
import { GoogleGenAI, Type } from "@google/genai";
import {
  UnderwritingInput,
  GeneratedRationale,
  GroundingSource,
  HeaderFillResponse,
} from "../types";
import { SYSTEM_MODEL, HEADER_MODEL } from "../constants";

/**
 * 0.01% Panel hardening:
 * - Detailed error surfacing (HTTP status, codes, messages)
 * - logGeminiError helper for diagnostic visibility
 * - Lazy AI client init (no module-import crash)
 * - Timeout wrapper for tool/search calls
 * - Prompt-injection safe userPrompt (JSON.stringify)
 * - Robust text extraction for tool responses
 * - Brace-balanced JSON extraction
 * - Normalisation/clamping of key fields
 * - Correct defaults (only "Not applicable" when Public=No)
 * - Safe JSON.parse for rationale
 * - In-memory cache for header fill (TTL)
 * - Safer IDs (crypto.randomUUID when available)
 */

/* ----------------------------- AI client init ----------------------------- */

let _ai: GoogleGenAI | null = null;

const getAI = () => {
  const key = process.env.API_KEY;
  if (!key) throw new Error("Missing API_KEY (process.env.API_KEY).");
  if (!_ai) _ai = new GoogleGenAI({ apiKey: key });
  return _ai;
};

/* ------------------------------- Error Logging ---------------------------- */

/**
 * Extracts and logs full diagnostic information from Gemini API errors.
 */
const logGeminiError = (e: any, context: string) => {
  console.error(`[Gemini API Error] Context: ${context}`, e);

  const status = e?.status ?? e?.code ?? e?.response?.status ?? "UNKNOWN_CODE";
  const message = e?.message ?? "Unexpected error in the Gemini SDK.";
  const details =
    e?.errorDetails ?? e?.cause ?? e?.details ?? e?.response?.data ?? "None";

  console.group(`Diagnostic Details - ${context}`);
  console.error(`Status/Code: ${status}`);
  console.error(`Message: ${message}`);
  console.error(`Details:`, details);
  console.groupEnd();

  return { status, message, details };
};

/* -------------------------------- Utilities ------------------------------ */

const withTimeout = async <T>(p: Promise<T>, ms: number): Promise<T> =>
  Promise.race([
    p,
    new Promise<T>((_, rej) =>
      setTimeout(() => rej(new Error(`Timeout after ${ms}ms`)), ms)
    ),
  ]);

const getResponseText = (resp: any): string => {
  // Use the .text property directly as per @google/genai guidelines
  if (typeof resp?.text === "string" && resp.text.trim()) return resp.text.trim();

  const candidate = resp?.candidates?.[0];
  if (!candidate) return "";

  const parts = candidate.content?.parts;
  if (!parts?.length) return "";

  // Combine all text parts
  return parts.map((p: any) => p?.text ?? "").join("").trim();
};

/**
 * Extract the first valid JSON object from a string (brace-balanced, string-safe).
 */
const extractFirstJsonObject = (text: string) => {
  if (!text || !text.trim()) {
    throw new Error("Empty model response. This can happen if search fails to find info or a safety filter triggers.");
  }

  const start = text.indexOf("{");
  if (start < 0) {
    throw new Error(`No JSON object found in response. Raw text received: "${text.substring(0, 50)}..."`);
  }

  let depth = 0;
  let inStr = false;
  let esc = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (inStr) {
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = false;
        continue;
      }
      continue;
    }

    if (ch === '"') {
      inStr = true;
      continue;
    }
    if (ch === "{") depth++;
    if (ch === "}") depth--;

    if (depth === 0) {
      const jsonStr = text.slice(start, i + 1);
      return JSON.parse(jsonStr);
    }
  }

  throw new Error("Unbalanced JSON braces in response.");
};

const clampListed = (v: any): "Yes" | "No" | "[TBD]" => {
  if (v === "Yes" || v === "No" || v === "[TBD]") return v;
  return "[TBD]";
};

const safeJsonParse = <T = any>(text: string, fallback: T): T => {
  try {
    return text && text.trim() ? (JSON.parse(text) as T) : fallback;
  } catch {
    return fallback;
  }
};

const makeId = (): string => {
  const uuid = (globalThis as any)?.crypto?.randomUUID?.();
  return uuid ?? Math.random().toString(36).slice(2);
};

/* ----------------------------- Header caching ----------------------------- */

const headerCache = new Map<string, { expires: number; value: HeaderFillResponse }>();
const HEADER_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

const headerCacheKey = (insuredName: string, identifier: string) =>
  (identifier || insuredName).trim().toUpperCase();

const getCachedHeader = (k: string) => {
  const hit = headerCache.get(k);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (hit) headerCache.delete(k);
  return null;
};

const setCachedHeader = (k: string, v: HeaderFillResponse) => {
  headerCache.set(k, { expires: Date.now() + HEADER_TTL_MS, value: v });
};

/* -------------------------------- fillHeader ----------------------------- */

export const fillHeader = async (
  insuredName: string,
  identifier: string
): Promise<HeaderFillResponse> => {
  const k = headerCacheKey(insuredName, identifier);
  const cached = getCachedHeader(k);
  if (cached) return cached;

  const systemInstruction = `
You are an expert financial research assistant. Your task is to fill underwriting “Header Fields” ONLY.

STRICT OUTPUT RULE:
- Return ONLY a raw JSON object.
- Do NOT include markdown formatting like \`\`\`json.
- Use Google Search to find the most recent listing details, market cap, and total assets.
- If info is missing, use [TBD].

JSON SCHEMA:
{
  "isPubliclyListed": "Yes/No/[TBD]",
  "ticker": "string or Not applicable or [TBD]",
  "exchange": "string or Not applicable or [TBD]",
  "marketCap": "<value + currency> (as of <date>)",
  "totalAssets": "<value + currency> (as of <date>)",
  "isUsListed": "<Yes/No/[TBD]/Not applicable> (confidence: <High/Med/Low>)",
  "flags": "string describing any contradictions"
}
  `.trim();

  const userPrompt = `Insured: ${JSON.stringify(insuredName)}, Identifier: ${JSON.stringify(identifier || "None")}. Find financial details.`;

  let response: any;
  try {
    // Extended timeout to 45s for deep search + thinking
    response = await withTimeout(
      getAI().models.generateContent({
        model: HEADER_MODEL,
        contents: userPrompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
          maxOutputTokens: 2048,
          temperature: 0.1,
          // Fixed: Increased thinking budget to ensure search results are processed into text
          thinkingConfig: { thinkingBudget: 1024 },
        },
      }),
      45000
    );
  } catch (e: any) {
    const { status, message } = logGeminiError(e, "fillHeader Request");
    const fallback: HeaderFillResponse = {
      isPubliclyListed: "[TBD]",
      ticker: "[TBD]",
      exchange: "[TBD]",
      marketCap: "[TBD]",
      totalAssets: "[TBD]",
      isUsListed: "[TBD] (confidence: Low; basis: API Error)",
      flags: `API ERROR [${status}]: ${message}`,
    };
    setCachedHeader(k, fallback);
    return fallback;
  }

  const text = getResponseText(response);

  let rawJson: any;
  try {
    rawJson = extractFirstJsonObject(text);
  } catch (e: any) {
    console.error("fillHeader parse failed:", e?.message, "Raw text:", text);
    const fallback: HeaderFillResponse = {
      isPubliclyListed: "[TBD]",
      ticker: "[TBD]",
      exchange: "[TBD]",
      marketCap: "[TBD]",
      totalAssets: "[TBD]",
      isUsListed: "[TBD]",
      flags: `PARSE ERROR: ${e?.message ?? "unknown"}`,
    };
    setCachedHeader(k, fallback);
    return fallback;
  }

  const isPublic = clampListed(rawJson.isPubliclyListed);
  const notApplicable = isPublic === "No";

  const result: HeaderFillResponse = {
    isPubliclyListed: isPublic,
    ticker: notApplicable ? "Not applicable" : (rawJson.ticker ?? "[TBD]"),
    exchange: notApplicable ? "Not applicable" : (rawJson.exchange ?? "[TBD]"),
    marketCap: notApplicable ? "Not applicable" : (rawJson.marketCap ?? "[TBD]"),
    totalAssets: notApplicable ? "Not applicable" : (rawJson.totalAssets ?? "[TBD]"),
    isUsListed: notApplicable ? "Not applicable" : (rawJson.isUsListed ?? "[TBD]"),
    flags: rawJson.flags ?? "None",
  };

  setCachedHeader(k, result);
  return result;
};

/* ---------------------------- generateRationale --------------------------- */

export const generateRationale = async (
  input: UnderwritingInput
): Promise<GeneratedRationale> => {
  const systemInstruction = `
You are a D&O Underwriting Assistant. Convert notes into a formal Rationale JSON.
Use ONLY provided metadata and notes. No external search.

JSON SCHEMA:
{
  "sections": [{"title": "string", "content": "string"}],
  "missingInfo": ["string"],
  "auditFlags": ["string"]
}
  `.trim();

  const userPrompt = [
    "Insured=" + JSON.stringify(input.metadata.insuredName),
    "Notes=" + JSON.stringify(input.rawNotes),
    "RiskLens=" + JSON.stringify(input.riskLensData || "N/A"),
  ].join("\n");

  let response: any;
  try {
    response = await getAI().models.generateContent({
      model: SYSTEM_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                },
                required: ["title", "content"],
              },
            },
            missingInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            auditFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["sections", "missingInfo", "auditFlags"],
        },
        maxOutputTokens: 4096,
        temperature: 0.2,
        thinkingConfig: { thinkingBudget: 2048 },
      },
    });
  } catch (e: any) {
    const { status, message } = logGeminiError(e, "generateRationale Request");
    throw new Error(`Gemini API Error [${status}]: ${message}`);
  }

  const text = getResponseText(response);
  const rawJson = safeJsonParse<any>(text, { sections: [], missingInfo: [], auditFlags: [] });

  const groundingSources: GroundingSource[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    chunks.forEach((chunk: any) => {
      if (chunk.web) {
        groundingSources.push({ title: chunk.web.title, uri: chunk.web.uri });
      }
    });
  }

  return {
    id: makeId(),
    timestamp: new Date().toISOString(),
    insuredName: input.metadata.insuredName || "Unnamed Insured",
    sections: rawJson.sections || [],
    missingInfo: rawJson.missingInfo || [],
    auditFlags: rawJson.auditFlags || [],
    groundingSources,
    headerOutput: `
INSURED: ${input.metadata.insuredName}
TICKER: ${input.metadata.ticker || "N/A"}
TOTAL ASSETS: ${input.metadata.totalAssetSize || "N/A"}
    `.trim(),
  };
};

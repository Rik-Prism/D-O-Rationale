export interface PlacementMetadata {
  insuredName: string;
  identifier: string; // Ticker, CIK, LEI, or Company Number
  coverageType: string;
  limit: string;
  attachment: string;
  premium: string;
  par: string;
  term: string;
  totalAssetSize: string;
  renewalType: 'New' | 'Renewal';
  leadFollow: 'Lead' | 'Follow';
  shareWrittenPercent: string;
  broker: string;
  domicile: string;
  listing: string;
  industry: string;
  keyEndorsements: string;
  // Listing details
  isPubliclyListed: string;
  ticker: string;
  exchange: string;
  marketCap: string;
  isUsListed: string;
  headerFlags?: string;
}

export interface GenerationSettings {
  mode: 'audit' | 'tight';
}

export interface UnderwritingInput {
  metadata: PlacementMetadata;
  settings: GenerationSettings;
  rawNotes: string;
  riskLensData: string;
}

export interface RationaleSection {
  title: string;
  content: string;
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface GeneratedRationale {
  id: string;
  timestamp: string;
  insuredName: string;
  sections: RationaleSection[];
  missingInfo: string[];
  auditFlags: string[];
  groundingSources: GroundingSource[];
  headerOutput?: string;
}

export interface HeaderFillResponse {
  isPubliclyListed: string;
  ticker: string;
  exchange: string;
  marketCap: string;
  totalAssets: string;
  isUsListed: string;
  flags: string;
}
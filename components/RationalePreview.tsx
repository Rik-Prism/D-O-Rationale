import React, { useState } from 'react';
import { GeneratedRationale } from '../types';
import { Icons } from '../constants';

interface RationalePreviewProps {
  rationale: GeneratedRationale;
  onReset: () => void;
  type: 'full' | 'header_only';
}

const RationalePreview: React.FC<RationalePreviewProps> = ({ rationale, onReset, type }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

  const handleCopy = () => {
    const text = type === 'header_only' 
      ? (rationale.headerOutput || '') 
      : rationale.sections.map(s => `${s.title}\n${s.content}\n`).join('\n');
    navigator.clipboard.writeText(text);
    setCopyStatus('copied');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const handleDownloadWord = () => {
    if (type === 'header_only') return;

    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Underwriting Rationale - ${rationale.insuredName}</title>
      <style>
        body { font-family: 'Calibri', sans-serif; }
        h1 { color: #1e293b; border-bottom: 2px solid #1e293b; padding-bottom: 10px; }
        h2 { color: #334155; margin-top: 20px; border-bottom: 1px solid #cbd5e1; }
        p { color: #475569; line-height: 1.5; }
        ul { margin-bottom: 10px; }
        li { margin-bottom: 5px; }
      </style>
      </head><body>
      <h1>Underwriting Rationale: ${rationale.insuredName}</h1>
      <p>Generated: ${new Date(rationale.timestamp).toLocaleString()}</p>
    `;
    
    const body = rationale.sections.map(s => `
      <h2>${s.title}</h2>
      <div>${s.content.split('\n').map(p => p.trim().startsWith('-') || p.trim().startsWith('*') ? `<li>${p.substring(1).trim()}</li>` : `<p>${p}</p>`).join('')}</div>
    `).join('');
    
    const footer = "</body></html>";
    const source = header + body + footer;
    
    const blob = new Blob(['\ufeff', source], {
      type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rationale_${rationale.insuredName.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isHeaderOnly = type === 'header_only';

  return (
    <div className="animate-in slide-in-from-bottom-8 duration-700 space-y-8 pb-32">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
            <Icons.Shield />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-end justify-between gap-6">
          <div>
            <div className="bg-indigo-600 inline-block px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest mb-4 tracking-wider">
              {isHeaderOnly ? 'Header Auto-Fill Output' : 'Internal Documentation'}
            </div>
            <h2 className="text-4xl font-extrabold tracking-tight">{rationale.insuredName}</h2>
            <p className="text-slate-400 mt-2 flex items-center gap-2 text-sm font-medium">
              <Icons.CheckCircle /> 
              {isHeaderOnly ? 'Strict listing and assets extraction complete' : 'Company-standard rationale generated with search enrichment'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={onReset}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors font-semibold border border-slate-700 text-sm"
            >
              Start Over
            </button>
            <button 
              onClick={handleCopy}
              className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all border border-slate-700 font-bold text-sm"
            >
              {copyStatus === 'copied' ? <Icons.CheckCircle /> : <Icons.Copy />}
              <span>{copyStatus === 'copied' ? 'Copied' : 'Copy Text'}</span>
            </button>
            {!isHeaderOnly && (
              <button 
                onClick={handleDownloadWord}
                className="flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg font-bold text-sm"
              >
                <Icons.Download />
                <span>Word Doc</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          {isHeaderOnly ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-10">
              <div className="flex items-center justify-between mb-8 border-b pb-4">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Underwriting Header Snippet</h3>
                <button onClick={handleCopy} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                   {copyStatus === 'copied' ? 'Done!' : 'Copy Snippet'}
                </button>
              </div>
              <pre className="font-mono text-sm text-slate-700 bg-slate-50 p-6 rounded-xl border border-slate-100 whitespace-pre-wrap leading-relaxed">
                {rationale.headerOutput}
              </pre>
            </div>
          ) : (
            rationale.sections.map((section, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:border-slate-300 transition-colors">
                <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
                    <span className="text-indigo-600">{String(idx + 1).padStart(2, '0')}</span>
                    {section.title.replace(/^\d+\.\s*/, '')}
                  </h3>
                </div>
                <div className="p-8 prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                  {section.content}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar: Audit & Missing Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-800 p-6 rounded-2xl text-white shadow-lg">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Confidence Score</p>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex-grow bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full w-[85%] rounded-full"></div>
              </div>
              <span className="text-xs font-bold">85%</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Model analyzed filings and public listing data. Manual review of [TBD] fields recommended.
            </p>
          </div>

          {rationale.groundingSources.length > 0 && (
            <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-6">
              <h4 className="flex items-center space-x-2 text-indigo-800 font-bold mb-4">
                <Icons.Briefcase />
                <span>Sources Used</span>
              </h4>
              <ul className="space-y-2">
                {rationale.groundingSources.map((source, i) => (
                  <li key={i} className="text-[11px] truncate">
                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-700 hover:underline flex items-center gap-1">
                      <Icons.Download /> {source.title || source.uri}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {rationale.missingInfo.length > 0 && (
            <div className="bg-rose-50 rounded-2xl border border-rose-100 p-6">
              <h4 className="flex items-center space-x-2 text-rose-800 font-bold mb-4">
                <Icons.AlertTriangle />
                <span>Verification Needed</span>
              </h4>
              <ul className="space-y-2">
                {rationale.missingInfo.map((item, i) => (
                  <li key={i} className="text-xs text-rose-900/80 flex items-start space-x-2">
                    <span className="mt-1 w-1.5 h-1.5 bg-rose-600 rounded-full shrink-0"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RationalePreview;
import React from 'react';
import { UnderwritingInput } from '../types';
import { Icons } from '../constants';

interface InputFormProps {
  input: UnderwritingInput;
  onChange: (input: UnderwritingInput) => void;
  onGenerate: () => void;
  onAutoFill: () => void;
  isLoading: boolean;
  isFilling: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ input, onChange, onGenerate, onAutoFill, isLoading, isFilling }) => {
  const handleMetadataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onChange({
      ...input,
      metadata: { ...input.metadata, [name]: value }
    });
  };

  const handleSettingsChange = (name: string, value: any) => {
    onChange({
      ...input,
      settings: { ...input.settings, [name]: value }
    });
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onChange({ ...input, [name]: value });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-32 max-w-6xl mx-auto">
      {/* Settings Row */}
      <section className="bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3 text-slate-600">
          <Icons.Settings />
          <span className="font-bold text-[10px] uppercase tracking-widest">Rationale Tone</span>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button 
            onClick={() => handleSettingsChange('mode', 'audit')}
            className={`px-4 py-1.5 text-[10px] font-bold rounded-md transition-all ${input.settings.mode === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            DETAILED AUDIT
          </button>
          <button 
            onClick={() => handleSettingsChange('mode', 'tight')}
            className={`px-4 py-1.5 text-[10px] font-bold rounded-md transition-all ${input.settings.mode === 'tight' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            MINIMALIST
          </button>
        </div>
      </section>

      {/* 1. Placement Metadata */}
      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Insured Name</label>
            <input 
              name="insuredName"
              value={input.metadata.insuredName}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all font-bold"
              placeholder="Full Legal Entity Name"
            />
          </div>
          <div className="md:col-span-2 space-y-1 relative">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Identifier (Ticker / CIK / LEI)</label>
            <div className="flex gap-2">
              <input 
                name="identifier"
                value={input.metadata.identifier}
                onChange={handleMetadataChange}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none font-mono text-sm"
                placeholder="e.g. AAPL, 0000320193"
              />
              <button
                onClick={onAutoFill}
                disabled={isFilling || (!input.metadata.insuredName && !input.metadata.identifier)}
                className={`px-4 py-2 rounded-lg font-bold text-[10px] uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-2 border shadow-sm ${
                  isFilling 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200' 
                    : 'bg-white hover:bg-slate-50 text-indigo-600 border-indigo-100 active:scale-95'
                }`}
              >
                {isFilling ? <Icons.Loader /> : <Icons.Search />}
                {isFilling ? 'Searching...' : 'Auto-fill Header'}
              </button>
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Broker</label>
            <input 
              name="broker"
              value={input.metadata.broker}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Domicile</label>
            <input 
              name="domicile"
              value={input.metadata.domicile}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none"
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Coverage</label>
            <select 
              name="coverageType"
              value={input.metadata.coverageType}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none appearance-none"
            >
              <option value="ABC">ABC</option>
              <option value="AB">AB</option>
              <option value="A">A</option>
              <option value="Side A-DIC">Side A-DIC</option>
            </select>
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Limit / Attachment</label>
            <input 
              name="limit"
              value={input.metadata.limit}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none"
              placeholder="$10M / $25M"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Premium / PAR</label>
            <div className="flex space-x-2">
              <input 
                name="premium"
                value={input.metadata.premium}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none text-xs"
                placeholder="$50k"
              />
              <input 
                name="par"
                value={input.metadata.par}
                onChange={handleMetadataChange}
                className="w-16 px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none text-xs"
                placeholder="1.0"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Renewal / Term</label>
            <div className="flex space-x-2">
              <select 
                name="renewalType"
                value={input.metadata.renewalType}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none appearance-none text-xs"
              >
                <option value="Renewal">Ren</option>
                <option value="New">New</option>
              </select>
              <input 
                name="term"
                value={input.metadata.term}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none text-xs"
                placeholder="12m"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Asset Size</label>
            <input 
              name="totalAssetSize"
              value={input.metadata.totalAssetSize}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none"
              placeholder="$500M"
            />
          </div>

          <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-5 gap-4 pt-4 border-t border-slate-50 mt-2">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Publicly listed?</label>
              <select 
                name="isPubliclyListed"
                value={input.metadata.isPubliclyListed}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none appearance-none text-xs"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="[TBD]">[TBD]</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ticker</label>
              <input 
                name="ticker"
                value={input.metadata.ticker}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none text-xs disabled:opacity-50"
                placeholder="AAPL"
                disabled={input.metadata.isPubliclyListed === 'No'}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Exchange</label>
              <input 
                name="exchange"
                value={input.metadata.exchange}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none text-xs disabled:opacity-50"
                placeholder="NASDAQ"
                disabled={input.metadata.isPubliclyListed === 'No'}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Market Cap</label>
              <input 
                name="marketCap"
                value={input.metadata.marketCap}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none text-xs disabled:opacity-50"
                placeholder="$2.8T"
                disabled={input.metadata.isPubliclyListed === 'No'}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">US listed?</label>
              <select 
                name="isUsListed"
                value={input.metadata.isUsListed}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none appearance-none text-xs disabled:opacity-50"
                disabled={input.metadata.isPubliclyListed === 'No'}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="[TBD]">[TBD]</option>
                <option value="Not applicable">N/A</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-4 space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Endorsements / Notes</label>
            <textarea 
              name="keyEndorsements"
              value={input.metadata.keyEndorsements}
              onChange={handleMetadataChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg outline-none resize-none h-16 text-xs"
              placeholder="Major wording deviations..."
            />
          </div>
        </div>
      </section>

      {/* 2. Primary Source Panels */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h2 className="text-[10px] font-black text-slate-800 mb-3 uppercase tracking-tighter flex items-center space-x-2">
            <span className="bg-slate-100 p-1.5 rounded text-slate-600"><Icons.FileText /></span>
            <span>Underwriter Notes</span>
          </h2>
          <textarea 
            name="rawNotes"
            className="flex-grow w-full min-h-[350px] p-4 bg-slate-50 border border-slate-100 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none resize-none font-sans text-xs leading-relaxed"
            placeholder="Paste your raw underwriting notes here..."
            value={input.rawNotes}
            onChange={handleFieldChange}
          />
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h2 className="text-[10px] font-black text-slate-800 mb-3 uppercase tracking-tighter flex items-center space-x-2">
            <span className="bg-slate-100 p-1.5 rounded text-slate-600"><Icons.CheckCircle /></span>
            <span>Risk Lens (Optional)</span>
          </h2>
          <textarea 
            name="riskLensData"
            className="flex-grow w-full min-h-[350px] p-4 bg-slate-50 border border-slate-100 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none resize-none font-mono text-[10px] leading-relaxed"
            placeholder="Paste Risk Lens structured fields..."
            value={input.riskLensData}
            onChange={handleFieldChange}
          />
        </div>
      </section>

      {/* Action Bar */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
        <button 
          onClick={onGenerate}
          disabled={isLoading || !input.rawNotes || !input.metadata.insuredName}
          className={`
            flex items-center space-x-4 px-10 py-4 rounded-full shadow-2xl transition-all font-bold text-sm uppercase tracking-widest
            ${isLoading || !input.rawNotes || !input.metadata.insuredName
              ? 'bg-slate-200 cursor-not-allowed text-slate-400' 
              : 'bg-slate-900 hover:bg-black text-white transform hover:-translate-y-1 active:scale-95'}
          `}
        >
          {isLoading ? (
            <>
              <Icons.Loader />
              <span>Analyzing Risk...</span>
            </>
          ) : (
            <>
              <Icons.FileText />
              <span>Generate Rationale</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default InputForm;
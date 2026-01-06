import React, { useState } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import RationalePreview from './components/RationalePreview';
import { UnderwritingInput, GeneratedRationale } from './types';
import { DEFAULT_METADATA, Icons, APP_NAME } from './constants';
import { generateRationale, fillHeader } from './services/geminiService';

const App: React.FC = () => {
  const [input, setInput] = useState<UnderwritingInput>({
    metadata: { ...DEFAULT_METADATA },
    settings: {
      mode: 'audit'
    },
    rawNotes: '',
    riskLensData: ''
  });
  
  const [rationale, setRationale] = useState<GeneratedRationale | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFilling, setIsFilling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAutoFill = async () => {
    if (!input.metadata.insuredName && !input.metadata.identifier) return;
    setIsFilling(true);
    setError(null);
    try {
      const enrichment = await fillHeader(input.metadata.insuredName, input.metadata.identifier);
      
      setInput(prev => {
        const m = prev.metadata;
        return {
          ...prev,
          metadata: {
            ...m,
            isPubliclyListed: m.isPubliclyListed && m.isPubliclyListed !== '[TBD]' ? m.isPubliclyListed : enrichment.isPubliclyListed,
            ticker: m.ticker ? m.ticker : enrichment.ticker,
            exchange: m.exchange ? m.exchange : enrichment.exchange,
            marketCap: m.marketCap ? m.marketCap : enrichment.marketCap,
            totalAssetSize: m.totalAssetSize ? m.totalAssetSize : enrichment.totalAssets,
            isUsListed: m.isUsListed && m.isUsListed !== '[TBD]' ? m.isUsListed : enrichment.isUsListed,
            headerFlags: enrichment.flags
          }
        };
      });
    } catch (err: any) {
      console.error(err);
      setError('Header auto-fill failed. You can still manually enter the details.');
    } finally {
      setIsFilling(false);
    }
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateRationale(input);
      setRationale(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate. Please check your inputs and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setRationale(null);
    setInput(prev => ({
      ...prev,
      metadata: { ...DEFAULT_METADATA },
      rawNotes: '',
      riskLensData: ''
    }));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {error && (
          <div className="mb-8 p-6 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-4 text-rose-800 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="bg-rose-100 p-2 rounded-lg">
                <Icons.AlertTriangle />
            </div>
            <div>
                <p className="font-bold">System Notice</p>
                <p className="text-sm opacity-80">{error}</p>
            </div>
          </div>
        )}

        {rationale ? (
          <RationalePreview 
            rationale={rationale} 
            onReset={handleReset} 
            type="full"
          />
        ) : (
          <>
            <div className="mb-12 text-center max-w-4xl mx-auto space-y-4">
              <h2 className="text-5xl font-black text-slate-900 tracking-tighter">
                RationaleWriter
              </h2>
              <p className="text-slate-500 font-medium tracking-tight">
                Standardize complex risk reviews into minimal, audit-ready rationales.
              </p>
            </div>
            
            <InputForm 
              input={input}
              onChange={setInput}
              onGenerate={handleGenerate}
              onAutoFill={handleAutoFill}
              isLoading={isLoading}
              isFilling={isFilling}
            />
          </>
        )}
      </main>

      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center space-x-2 grayscale opacity-50">
              <Icons.Shield />
              <span className="font-black tracking-tighter text-lg uppercase">{APP_NAME}</span>
            </div>
            <p className="text-slate-400 text-sm">
                Proprietary Internal Audit Support Tool &copy; {new Date().getFullYear()}
            </p>
            <div className="flex space-x-8 text-xs font-bold uppercase tracking-widest text-slate-400">
              <a href="#" className="hover:text-indigo-600 transition-colors">Audit Guidelines</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Technical Help</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
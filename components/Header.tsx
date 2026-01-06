
import React from 'react';
import { APP_NAME, Icons } from '../constants';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <Icons.FileText />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{APP_NAME}</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">D&O Elite Underwriting</p>
          </div>
        </div>
        <div className="hidden md:flex space-x-6 text-sm font-medium">
          <a href="#" className="text-slate-300 hover:text-white transition-colors">Drafts</a>
          <a href="#" className="text-slate-300 hover:text-white transition-colors">History</a>
          <a href="#" className="text-slate-300 hover:text-white transition-colors">Guidelines</a>
        </div>
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-2 text-xs bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-slate-300">Compliance Sync Active</span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;


import React, { useState } from 'react';
import { BusinessData } from '../types';
import BusinessDataForm from './BusinessDataForm';

interface Props {
  data: BusinessData;
  setData: (data: BusinessData) => void;
  isLive?: boolean;
}

const DatabasePage: React.FC<Props> = ({ data, setData, isLive = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDoc, setExpandedDoc] = useState<number | null>(null);

  const filteredDocs = data.documents.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-reveal">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold tracking-wider uppercase">
            System Config
          </div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Knowledge <span className="text-blue-600">Base</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium max-w-lg">
            Manage the operational intelligence and business identity that powers your voice agent.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <input
              type="text"
              placeholder="Search intelligence..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-80 shadow-sm transition-all group-hover:border-slate-300 dark:group-hover:border-slate-700"
            />
            <svg className="w-5 h-5 absolute left-4 top-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Core Identity */}
        <div className="lg:col-span-7 space-y-8 animate-reveal" style={{ animationDelay: '0.1s' }}>
          <div className="relative">
            <div className="absolute -left-4 top-0 bottom-0 w-1 bg-blue-600 rounded-full" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 pl-2">
              Voice Profile Context
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 font-black uppercase">Identity Core</span>
            </h2>
          </div>
          
          <div className="bg-white dark:bg-slate-900/40 backdrop-blur-sm rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
            <BusinessDataForm 
              data={data} 
              onChange={setData} 
              disabled={isLive}
            />
          </div>

          <div className="bg-blue-600/5 dark:bg-blue-600/10 border border-blue-200/50 dark:border-blue-500/20 p-6 rounded-3xl flex gap-5 items-start">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/20">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white mb-1 text-lg">Operational Safety</p>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm">
                Edits to the identity core are locked during active sessions to ensure model consistency. Your changes will be reflected in the next session you begin.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Ingested Knowledge Sidebar */}
        <div className="lg:col-span-5 space-y-8 animate-reveal" style={{ animationDelay: '0.2s' }}>
          <div className="relative">
            <div className="absolute -left-4 top-0 bottom-0 w-1 bg-purple-600 rounded-full" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 pl-2">
              Ingested Intelligence
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 font-black uppercase">Data Engine</span>
            </h2>
          </div>

          <div className="bg-slate-950 rounded-[2.5rem] p-1 border border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-8 space-y-6">
              {/* Document List or Empty State */}
              {data.documents.length === 0 ? (
                <div 
                  className="py-24 border-2 border-dashed border-slate-800 rounded-[2rem] flex flex-col items-center justify-center text-slate-500 text-center px-10 group hover:border-blue-500/50 transition-all cursor-pointer bg-slate-900/20"
                  onClick={() => document.getElementById('knowledge-upload-trigger')?.click()}
                >
                  <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-600 transition-all shadow-inner">
                    <svg className="w-8 h-8 text-slate-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-200 mb-2">No documents uploaded</h3>
                  <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
                    Upload business docs, manuals, or catalogs to extend your AI's specialized knowledge.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {filteredDocs.map((doc, i) => (
                    <div 
                      key={i} 
                      className="group bg-slate-900/50 rounded-2xl border border-slate-800/50 hover:border-blue-500/30 transition-all overflow-hidden"
                    >
                      <div className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-200 text-sm truncate">{doc.name}</h4>
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-0.5">Vectorized Content</p>
                        </div>
                        <button 
                          onClick={() => setExpandedDoc(expandedDoc === i ? null : i)}
                          className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
                        >
                          <svg className={`w-5 h-5 transition-transform ${expandedDoc === i ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                      {expandedDoc === i && (
                        <div className="px-4 pb-4 animate-reveal">
                          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400 leading-relaxed max-h-40 overflow-y-auto">
                            {doc.content}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Stats Footer */}
              <div className="pt-6 border-t border-slate-800/50 flex items-center justify-between text-xs font-bold">
                <div className="flex items-center gap-2 text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span>{data.documents.length} Records Ingested</span>
                </div>
                <button 
                  onClick={() => document.getElementById('knowledge-upload-trigger')?.click()}
                  className="text-blue-500 hover:text-blue-400 transition-colors uppercase tracking-widest"
                >
                  + Add Data
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabasePage;

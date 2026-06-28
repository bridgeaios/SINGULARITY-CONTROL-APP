import React from 'react';
import { Sparkles, Search, GitBranch, Shield, FileCode, CheckCircle, AlertTriangle, RefreshCw, ChevronRight } from 'lucide-react';
import { DriftFile } from '../../types';

interface ConflictResolutionDashboardProps {
  driftFiles: DriftFile[];
  selectedFile: DriftFile | null;
  setSelectedFile: (file: DriftFile | null) => void;
  explanationMap: Record<string, string>;
  isExplaining: boolean;
  resolvingFiles: Record<string, boolean>;
  resolutionStatus: Record<string, string>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTabFilter: 'all' | 'unresolved' | 'resolved';
  setActiveTabFilter: (filter: 'all' | 'unresolved' | 'resolved') => void;
  handleResolveConflict: (filePath: string, resolution: 'keep_remote' | 'keep_local' | 'manual') => void;
  handleResolveAllConflicts: (resolution: 'keep_remote' | 'keep_local' | 'manual') => void;
  isBulkResolving: boolean;
  onAutomatedReconcile?: () => void;
}

export default function ConflictResolutionDashboard({
  driftFiles,
  selectedFile,
  setSelectedFile,
  explanationMap,
  isExplaining,
  resolvingFiles,
  resolutionStatus,
  searchQuery,
  setSearchQuery,
  activeTabFilter,
  setActiveTabFilter,
  handleResolveConflict,
  handleResolveAllConflicts,
  isBulkResolving,
  onAutomatedReconcile
}: ConflictResolutionDashboardProps) {
  
  const filteredFiles = driftFiles.filter(file => {
    const matchesSearch = file.filePath.toLowerCase().includes(searchQuery.toLowerCase());
    const isResolved = !!resolutionStatus[file.filePath];
    if (activeTabFilter === 'resolved') return matchesSearch && isResolved;
    if (activeTabFilter === 'unresolved') return matchesSearch && !isResolved;
    return matchesSearch;
  });

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-6" id="conflict-resolution-dashboard">
      {/* Dashboard Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" /> AI-Powered Conflict Resolution Dashboard
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Deeply inspect and patch {driftFiles.filter(f => !resolutionStatus[f.filePath]).length} outstanding workspace drift events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {onAutomatedReconcile && driftFiles.length > 0 && (
            <button 
              onClick={onAutomatedReconcile}
              className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-500/5 group"
            >
              <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
              Autonomous Convergence
            </button>
          )}
          <div className="relative w-full md:w-60">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search conflict files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/60 text-white font-mono text-xs border border-white/10 focus:border-cyan-550 focus:outline-none p-2 pl-9 rounded-xl"
            />
          </div>

          <div className="flex bg-[#0d1117] border border-white/5 p-1 rounded-xl text-xs font-mono">
            {(['all', 'unresolved', 'resolved'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveTabFilter(filter)}
                className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[10px] font-bold cursor-pointer transition ${
                  activeTabFilter === filter 
                    ? 'bg-cyan-500/10 text-cyan-400 font-extrabold border border-cyan-500/20' 
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[580px]">
        {/* Left: Conflict File List */}
        <div className="lg:col-span-4 border border-white/5 rounded-2xl overflow-hidden flex flex-col bg-black/20">
          <div className="p-3 bg-white/5 border-b border-white/5 flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Target Inventory</span>
            <span className="text-[10px] font-mono text-cyan-400">{filteredFiles.length} matched</span>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredFiles.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <CheckCircle className="w-8 h-8 text-emerald-500/30" />
                <p className="text-xs text-gray-500 font-mono italic">No matching drift items found in current inventory index.</p>
              </div>
            ) : (
              filteredFiles.map((file) => (
                <button
                  key={file.filePath}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full p-4 border-b border-white/5 flex items-start gap-3 text-left transition relative group ${
                    selectedFile?.filePath === file.filePath ? 'bg-cyan-500/5 border-l-2 border-l-cyan-500' : 'hover:bg-white/5'
                  }`}
                >
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                    resolutionStatus[file.filePath] ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500 animate-pulse'
                  }`} />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`text-[11px] font-mono truncate font-bold ${
                        selectedFile?.filePath === file.filePath ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'
                      }`}>
                        {file.filePath.split('/').pop()}
                      </span>
                      <ChevronRight className={`w-3.5 h-3.5 transition ${selectedFile?.filePath === file.filePath ? 'text-cyan-400 opacity-100' : 'text-gray-600 opacity-0 group-hover:opacity-100'}`} />
                    </div>
                    
                    <div className="flex flex-col items-start gap-1">
                      {file.classification && (
                        <span className={`px-1.5 py-0.5 rounded-[4px] text-[8px] uppercase tracking-wider font-bold border ${
                          file.classification === 'REJECT_SECURITY_RISK' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                          file.classification === 'SAFE_TO_MERGE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                          'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                        }`}>
                          {file.classification.replace(/_/g, ' ')}
                        </span>
                      )}
                      <span className="text-[9px] text-gray-500 font-mono truncate w-full italic">{file.filePath}</span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: Resolution View */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {selectedFile ? (
            <div className="flex-1 border border-white/10 rounded-2xl bg-[#0a0c10] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-right-4 duration-300">
              {/* Header */}
              <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <FileCode className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">{selectedFile.filePath.split('/').pop()}</h4>
                    <p className="text-[10px] text-gray-500 font-mono">{selectedFile.filePath}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-widest ${
                    resolutionStatus[selectedFile.filePath] ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {resolutionStatus[selectedFile.filePath] ? 'RESOLVED' : 'DRIFT DETECTED'}
                  </span>
                </div>
              </div>

              {/* Resolution AI Explainer */}
              <div className="p-5 flex-1 overflow-y-auto custom-scrollbar space-y-6">
                <div className={`border rounded-xl p-4 flex gap-3.5 items-start ${
                  selectedFile.classification === 'REJECT_SECURITY_RISK' 
                    ? 'bg-red-950/20 border-red-500/20' 
                    : 'bg-[#0e1622] border-cyan-500/10'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                    selectedFile.classification === 'REJECT_SECURITY_RISK'
                      ? 'bg-red-500/10 border-red-500/20'
                      : 'bg-cyan-500/10 border-cyan-500/20'
                  }`}>
                    {selectedFile.classification === 'REJECT_SECURITY_RISK' ? (
                      <Shield className="w-4 h-4 text-red-400" />
                    ) : (
                      <Sparkles className={`w-4 h-4 text-cyan-400 ${isExplaining ? 'animate-spin' : 'animate-pulse'}`} />
                    )}
                  </div>
                  
                  <div className="space-y-1 w-full">
                    <div className="flex items-center justify-between">
                      <h5 className={`text-[10px] font-bold uppercase tracking-wider font-mono ${
                        selectedFile.classification === 'REJECT_SECURITY_RISK' ? 'text-red-400' : 'text-cyan-400'
                      }`}>
                        {selectedFile.classification === 'REJECT_SECURITY_RISK' ? 'Security Audit Alert' : 'Gemini AI Explainer Insights'}
                      </h5>
                    </div>
                    
                    {isExplaining ? (
                      <div className="space-y-2 pt-1">
                        <div className="h-2.5 bg-cyan-950/40 rounded w-full animate-pulse" />
                        <div className="h-2.5 bg-cyan-950/40 rounded w-[60%] animate-pulse" />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-300 leading-relaxed font-sans">
                          {explanationMap[selectedFile.filePath] || 'No analysis available for this drift item.'}
                        </p>
                        {selectedFile.riskNote && (
                          <div className={`p-2.5 rounded-lg border text-[11px] font-mono leading-tight ${
                            selectedFile.classification === 'REJECT_SECURITY_RISK'
                              ? 'bg-red-500/10 border-red-500/20 text-red-300'
                              : 'bg-white/5 border-white/5 text-gray-400'
                          }`}>
                            <span className="font-bold uppercase mr-1">Risk Detail:</span>
                            {selectedFile.riskNote}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Diff Viewer Placeholder */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
                    <FileCode className="w-3 h-3" /> Raw Diff Inspection
                  </h5>
                  <div className="bg-black/60 border border-white/5 rounded-xl p-4 font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre">
                    {selectedFile.vpsDiff || "// No diff data provided by VPS sync handler."}
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-4 bg-white/5 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleResolveConflict(selectedFile.filePath, 'keep_remote')}
                    disabled={resolvingFiles[selectedFile.filePath]}
                    className="bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-xl border border-white/10 transition disabled:opacity-40"
                  >
                    Keep Remote (Discard)
                  </button>
                  <button 
                    onClick={() => handleResolveConflict(selectedFile.filePath, 'keep_local')}
                    disabled={resolvingFiles[selectedFile.filePath] || selectedFile.classification === 'REJECT_SECURITY_RISK'}
                    className={`text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-xl transition disabled:opacity-40 border ${
                      selectedFile.classification === 'REJECT_SECURITY_RISK' 
                        ? 'bg-red-500/5 text-red-400 border-red-500/10 cursor-not-allowed' 
                        : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border-cyan-500/20'
                    }`}
                  >
                    Keep Local (Override)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-gray-500">Bulk Actions:</span>
                  <button 
                    onClick={() => handleResolveAllConflicts('keep_remote')}
                    disabled={isBulkResolving}
                    className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 transition group"
                    title="Bulk Resolve: Keep Remote (All)"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isBulkResolving ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-12 text-center bg-white/[0.01]">
              <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-gray-600" />
              </div>
              <h4 className="text-base font-bold text-gray-400 uppercase tracking-widest">No Selection</h4>
              <p className="text-sm text-gray-600 max-w-xs mt-2">Select a drift item from the target inventory on the left to begin forensic reconciliation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

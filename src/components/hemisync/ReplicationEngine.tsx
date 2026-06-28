import React from 'react';
import { GitBranch, Sparkles, RefreshCw, Search } from 'lucide-react';
import { DriftFile, UserProfile } from '../../types';

interface ReplicationEngineProps {
  driftFiles: DriftFile[];
  user: UserProfile | null;
  targetBranch: string;
  setTargetBranch: (branch: string) => void;
  commitMsg: string;
  setCommitMsg: (msg: string) => void;
  prTitle: string;
  setPrTitle: (title: string) => void;
  tagList: string;
  setTagList: (tags: string) => void;
  isGeneratingAi: boolean;
  isSyncing: boolean;
  isScanning: boolean;
  isDiagnosing: boolean;
  traceLoading: boolean;
  suggestCommitWithAi: () => void;
  handleSyncClick: (e: React.FormEvent) => void;
  handleScanClick: () => void;
  runDiagnostics: () => void;
  executeTrace: () => void;
}

export default function ReplicationEngine({
  driftFiles,
  user,
  targetBranch,
  setTargetBranch,
  commitMsg,
  setCommitMsg,
  prTitle,
  setPrTitle,
  tagList,
  setTagList,
  isGeneratingAi,
  isSyncing,
  isScanning,
  isDiagnosing,
  traceLoading,
  suggestCommitWithAi,
  handleSyncClick,
  handleScanClick,
  runDiagnostics,
  executeTrace
}: ReplicationEngineProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 col-span-1 lg:col-span-2 flex flex-col justify-between">
      <form onSubmit={handleSyncClick} className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <GitBranch className="w-4 h-4 text-cyan-400 animate-pulse" /> Codebase Replication Engine
          </h3>
          <button
            type="button"
            onClick={suggestCommitWithAi}
            disabled={isGeneratingAi || isSyncing}
            className="text-[9px] font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 px-2.5 py-1 rounded border border-cyan-500/15 flex items-center gap-1 cursor-pointer transition disabled:opacity-40"
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            {isGeneratingAi ? "Generating..." : "Suggest conventional with Gemini AI"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">Target Branch</label>
            <input 
              type="text"
              value={targetBranch}
              onChange={(e) => setTargetBranch(e.target.value)}
              placeholder="e.g. main"
              className="w-full bg-black/60 text-white font-mono text-xs border border-white/10 focus:border-cyan-550 focus:outline-none p-2 rounded-xl"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">PR Release Tags</label>
            <input 
              type="text"
              value={tagList}
              onChange={(e) => setTagList(e.target.value)}
              placeholder="comma separated values"
              className="w-full bg-black/60 text-white font-mono text-xs border border-white/10 focus:border-cyan-550 focus:outline-none p-2 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">Commit Message</label>
          <input 
            type="text"
            value={commitMsg}
            onChange={(e) => setCommitMsg(e.target.value)}
            placeholder="conventional commit style..."
            className="w-full bg-black/60 text-white font-mono text-xs border border-white/10 focus:border-cyan-550 focus:outline-none p-2 rounded-xl"
            required
          />
        </div>

        <div>
          <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">Proposed Pull Request Title</label>
          <input 
            type="text"
            value={prTitle}
            onChange={(e) => setPrTitle(e.target.value)}
            placeholder="merge hotpatch to master..."
            className="w-full bg-black/60 text-white font-mono text-xs border border-white/10 focus:border-cyan-550 focus:outline-none p-2 rounded-xl"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={executeTrace}
            disabled={traceLoading || isSyncing}
            className="bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-cyan-400 text-xs px-4 py-2.5 rounded-xl disabled:opacity-50 transition cursor-pointer font-bold flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${traceLoading ? 'animate-spin' : ''}`} />
            Trace PM2
          </button>
          <button
            type="button"
            onClick={handleScanClick}
            disabled={isScanning || isSyncing}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs px-4 py-2.5 rounded-xl disabled:opacity-50 transition cursor-pointer font-semibold flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            Scan Drift
          </button>
          <button
            type="button"
            onClick={runDiagnostics}
            disabled={isDiagnosing || isSyncing}
            className={`flex-1 ${isDiagnosing ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/15 text-cyan-400'} text-xs px-4 py-2.5 rounded-xl disabled:opacity-50 transition cursor-pointer font-extrabold flex items-center justify-center gap-2 border shadow-[0_0_15px_rgba(6,182,212,0.1)]`}
          >
            <Search className={`w-3.5 h-3.5 ${isDiagnosing ? 'animate-pulse' : ''}`} />
            {isDiagnosing ? 'READ-ONLY COMPARISON IN PROGRESS...' : 'Initiate Drift Diagnostics'}
          </button>
          <button
            type="submit"
            disabled={isSyncing || driftFiles.length === 0}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs px-4 py-2.5 rounded-xl disabled:opacity-45 font-semibold transition cursor-pointer shadow-lg shadow-cyan-500/5 flex items-center justify-center gap-2"
          >
            <GitBranch className="w-3.5 h-3.5 text-black font-extrabold" />
            <span className="text-black font-extrabold">Replicate to Git & Create PR</span>
          </button>
        </div>
      </form>
    </div>
  );
}

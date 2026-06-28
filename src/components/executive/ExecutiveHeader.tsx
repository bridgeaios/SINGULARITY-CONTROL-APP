import React from "react";
import { Award, Target, RefreshCw } from "lucide-react";

interface ExecutiveHeaderProps {
  handleSnapshot: () => void;
  snapshotLoading: boolean;
}

export default function ExecutiveHeader({
  handleSnapshot,
  snapshotLoading,
}: ExecutiveHeaderProps) {
  return (
    <div className="p-6 bg-gradient-to-br from-[#0d1117] to-[#0a0c10] border border-white/10 rounded-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -z-10 animate-pulse"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-[10px] font-mono font-black text-cyan-400 uppercase tracking-widest">
              EXECUTIVE CORE v3.4.2-CODEX
            </span>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-gray-500">
              Sovereign State Command Throne
            </span>
            <span className="px-2 py-0.5 bg-fuchsia-500/10 border border-fuchsia-500/30 rounded-full text-[10px] font-mono font-black text-fuchsia-400 uppercase tracking-widest animate-pulse">
              GOVERNING MANDATE: ACTIVE
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
            <Target className="w-6 h-6 text-cyan-400" />
            Singularity Executive Dashboard
          </h2>
          <p className="text-xs text-gray-400 max-w-xl leading-relaxed">
            Consolidated governance scoring, cognitive swarm orchestration,
            judicial Merkle audits, and deterministic treasury stabilization for
            the Sovereign OS.
          </p>
        </div>

        <button
          onClick={handleSnapshot}
          disabled={snapshotLoading}
          className="px-5 py-2.5 bg-white text-black hover:bg-gray-200 font-mono font-black uppercase text-[11px] tracking-widest rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.1)] shrink-0"
        >
          {snapshotLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Award className="w-4 h-4" />
          )}
          ARCHIVE SNAPSHOT
        </button>
      </div>
    </div>
  );
}

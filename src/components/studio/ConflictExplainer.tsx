import React from 'react';

export default function ConflictExplainer() {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">DIAGNOSTIC CRITERIA</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">C. Conflict Explainer (Dual-Channel Engine)</h3>
        </div>
        <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20 p-0.5 px-2 rounded-full uppercase">
          Primary Active
        </span>
      </div>

      <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-3 text-xs leading-relaxed">
        <div className="flex items-center justify-between border-b border-white/5 pb-2 text-[11px] font-mono">
          <span className="text-white font-bold uppercase tracking-wide">Orchestrator Pipeline Priority</span>
          <span className="text-cyan-400 font-bold font-mono">ACTIVE: UPGRADED GEMINI CHANNEL</span>
        </div>

        <div className="space-y-2.5 text-gray-300">
          <div className="flex justify-between items-start text-[11px] font-mono">
            <span className="text-gray-500 font-bold">1. Primary LLM:</span>
            <span className="text-white uppercase font-bold">Gemini 3.5 Flash Model</span>
          </div>
          <div className="flex justify-between items-start text-[11px] font-mono">
            <span className="text-gray-500 font-bold">2. Local Explainer Fallback:</span>
            <span className="text-white uppercase font-bold">Active Regex Classifier</span>
          </div>
          <div className="flex justify-between items-start text-[11px] font-mono">
            <span className="text-gray-500 font-bold">3. Offline Parser Target:</span>
            <span className="text-white uppercase font-bold">Local File Watcher</span>
          </div>
        </div>

        <div className="p-3 bg-cyan-500/5 rounded-lg border border-cyan-500/10 space-y-1 mt-4 text-[11px] font-mono">
          <p className="text-white font-bold uppercase text-[9px] tracking-wider text-cyan-400">Conflict Explanation Struct:</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-gray-400">
            <div>• Summary Briefing: <strong className="text-white">Active</strong></div>
            <div>• Risk Index level: <strong className="text-white">Structured</strong></div>
            <div>• Action Checklist: <strong className="text-white">Dynamic</strong></div>
            <div>• Governance Constraint: <strong className="text-white">Validated</strong></div>
            <div>• Treasury Impact Margin: <strong className="text-white">Continuous</strong></div>
            <div>• Operational Bottlenecks: <strong className="text-white">Indexed</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

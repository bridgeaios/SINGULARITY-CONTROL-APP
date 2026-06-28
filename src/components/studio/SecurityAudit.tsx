import React from 'react';
import { CheckCircle } from 'lucide-react';

export default function SecurityAudit() {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">SECURITY SHIELD LOGS</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">I. Production-Grade Privacy & Security Audit</h3>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/20 p-0.5 px-2 rounded-full uppercase font-bold">
          Zero Leaks
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
        <div className="flex items-start gap-2.5 p-3.5 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="font-bold text-white uppercase text-[10px] tracking-wide">Key Storage Gating Rules</p>
            <p className="text-gray-400 text-[11px] leading-relaxed mt-0.5">No raw credentials rendered, masked keys, no API tokens printed within client components.</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="font-bold text-white uppercase text-[10px] tracking-wide">Private Routes Protection</p>
            <p className="text-gray-400 text-[11px] leading-relaxed mt-0.5">Dual-factor auth checking on Port 3011 endpoints. Bypassing limited solely to registered owner tokens.</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="font-bold text-white uppercase text-[10px] tracking-wide">Leakage Scrape Guardrails</p>
            <p className="text-gray-400 text-[11px] leading-relaxed mt-0.5">Automatic pre-commit filters prevent checking secrets into Git repository during bulk hotpatch synchronizations.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

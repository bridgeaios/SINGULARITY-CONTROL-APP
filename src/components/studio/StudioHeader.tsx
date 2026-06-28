import React from 'react';
import { Bot, RefreshCw, ShieldCheck } from 'lucide-react';

interface StudioHeaderProps {
  handleRunAudit: () => void;
  auditLoading: boolean;
  lastAuditResult: any | null;
}

export default function StudioHeader({ handleRunAudit, auditLoading, lastAuditResult }: StudioHeaderProps) {
  return (
    <div className="p-6 bg-gradient-to-r from-cyan-950/40 via-[#0a0c10] to-[#0a0c10] border border-cyan-500/20 rounded-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-[10px] font-mono font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
              SINGULARITY OPERATIONAL MATRIX
            </span>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-gray-500">
              Unified Core AI Control Plane
            </span>
          </div>
          
          <h2 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
            <Bot className="w-5.5 h-5.5 text-cyan-400" />
            Singularity AI Studio & Audit Console
          </h2>
          
          <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
            Exhaustive status visualizer, provider validator, agent supervisor, Qdrant index ledger, and autonomic self-audit module for the complete BridgeAI ecosystem.
          </p>
        </div>
        
        <div className="flex flex-col gap-2 shrink-0">
          <button
            onClick={handleRunAudit}
            disabled={auditLoading}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-mono font-bold uppercase text-[11px] tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition disabled:opacity-40 cursor-pointer"
          >
            {auditLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                Auditing Operations...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-white" />
                Run Self-Audit Validation
              </>
            )}
          </button>
          {lastAuditResult && lastAuditResult.filePath && (
            <span className="text-[9px] font-mono text-emerald-400 text-center uppercase tracking-widest font-bold block">
              ✓ SAVED TO {lastAuditResult.filePath.split('/').pop()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

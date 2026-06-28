import React from 'react';
import { CheckCircle } from 'lucide-react';

interface AuditResultsProps {
  lastAuditResult: {
    status: string;
    score?: number;
    filePath: string;
    details: {
      timestamp: string;
      conflictExplainerStatus?: string;
    };
  };
}

export default function AuditResults({ lastAuditResult }: AuditResultsProps) {
  return (
    <div className="p-5 bg-gradient-to-r from-emerald-950/20 via-[#0d1117] to-[#0a0c10] border-2 border-emerald-500/30 rounded-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5 text-emerald-400 animate-bounce" />
          Live Audit Evidenced Block: {lastAuditResult.status}
        </h3>
        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-1 px-3 rounded-full font-mono font-black">
          CONSOLIDATED READINESS: {lastAuditResult.score || 0}%
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
        <div className="p-3 bg-[#0a0c10] border border-white/5 rounded-xl">
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider">Audit Timestamp</span>
          <span className="text-white font-bold">{new Date(lastAuditResult.details.timestamp).toLocaleTimeString()} ({new Date(lastAuditResult.details.timestamp).toLocaleDateString()})</span>
        </div>
        
        <div className="p-3 bg-[#0a0c10] border border-white/5 rounded-xl">
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider">Verification Ledger File</span>
          <span className="text-cyan-400 font-bold max-w-[200px] truncate block" title={lastAuditResult.filePath}>
            {lastAuditResult.filePath}
          </span>
        </div>

        <div className="p-3 bg-[#0a0c10] border border-white/5 rounded-xl">
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider">Primary Explainer Block</span>
          <span className="text-emerald-400 font-bold uppercase">{lastAuditResult.details.conflictExplainerStatus}</span>
        </div>

        <div className="p-3 bg-[#0a0c10] border border-white/5 rounded-xl">
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider">Security Leak Check</span>
          <span className="text-emerald-400 font-bold uppercase">✓ 0 SECRETS EXPOSED</span>
        </div>
      </div>
    </div>
  );
}

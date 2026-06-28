import React from 'react';
import { FileCheck2, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';

interface AuditLedgerProps {
  safeAudits: any[];
  safeDiagChecks: any[];
}

export default function AuditLedger({ safeAudits, safeDiagChecks }: AuditLedgerProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
      <div className="lg:col-span-3 bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-6">
          <FileCheck2 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Vault Audit Ledger</h3>
        </div>
        <div className="space-y-3">
          {safeAudits.map((log: any) => (
            <div key={log.id} className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl group hover:border-white/10 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-1 rounded-full bg-cyan-500 shadow-[0_0_5px_#06b6d4]" />
                  <span className="text-[11px] font-bold text-white tracking-tight">{log.action}</span>
                </div>
                <span className="text-[9px] font-mono text-gray-600 uppercase tracking-widest">{new Date(log.timestamp).toLocaleDateString()}</span>
              </div>
              <p className="text-[10px] text-gray-500 leading-relaxed font-sans">{log.details}</p>
              <div className="flex gap-3 items-center text-[8px] font-mono text-gray-700 mt-2.5 uppercase tracking-widest">
                <span className="text-cyan-500/60 font-bold">{log.user_role}</span>
                <span>•</span>
                <span>{log.user_email}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5 space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Diagnostics</h3>
          </div>
          <p className="text-[9px] text-gray-500 uppercase font-mono tracking-widest">Health: 100% Nominal</p>
        </div>

        <div className="space-y-3">
          {safeDiagChecks.map((check: any, idx: number) => (
            <div key={idx} className="bg-black/40 border border-white/5 p-3 rounded-xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{check.name}</span>
                {check.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <XCircle className="w-3.5 h-3.5 text-rose-500" />}
              </div>
              <p className="text-[9px] text-gray-600 font-mono leading-tight uppercase">{check.description}</p>
              <div className="text-[8px] font-mono text-cyan-500/80 bg-black/60 p-1.5 text-center rounded border border-white/5 uppercase">
                {check.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

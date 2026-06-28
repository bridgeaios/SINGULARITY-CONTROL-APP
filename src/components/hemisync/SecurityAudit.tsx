import React from 'react';
import { Shield, Lock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { DriftFile } from '../../types';

interface SecurityAuditProps {
  driftFiles: DriftFile[];
  showSecurityReport: boolean;
  setShowSecurityReport: (show: boolean) => void;
}

export default function SecurityAudit({ 
  driftFiles, 
  showSecurityReport, 
  setShowSecurityReport 
}: SecurityAuditProps) {
  const securityStatus = driftFiles.some(f => f.classification === 'REJECT_SECURITY_RISK') ? 'FAIL' : 
                         driftFiles.some(f => f.classification === 'NEEDS_MANUAL_REVIEW') ? 'PARTIAL' : 'PASS';

  return (
    <div className="space-y-6">
      <div className={`p-4 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
        securityStatus === 'FAIL' ? 'bg-red-500/10 border-red-500/20' : 
        securityStatus === 'PARTIAL' ? 'bg-amber-500/10 border-amber-500/20' : 
        'bg-emerald-500/10 border-emerald-500/20'
      }`}>
        <div className="flex items-center gap-3">
          <Shield className={`w-6 h-6 ${
            securityStatus === 'FAIL' ? 'text-red-400' : 
            securityStatus === 'PARTIAL' ? 'text-amber-400' : 
            'text-emerald-400'
          }`} />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">Codex Security Audit Status</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-lg font-black font-mono ${
                securityStatus === 'FAIL' ? 'text-red-500' : 
                securityStatus === 'PARTIAL' ? 'text-amber-500' : 
                'text-emerald-500'
              }`}>{securityStatus}</span>
              <span className="text-[10px] text-gray-500 font-mono">| Target: PASS_APP_END_TO_END_VERIFIED</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setShowSecurityReport(!showSecurityReport)}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white transition cursor-pointer"
        >
          {showSecurityReport ? 'Hide Audit Report' : 'View Security Audit Report'}
        </button>
      </div>

      {showSecurityReport && (
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" /> Production-Safe BridgeAI Codebase Review
            </h3>
            <span className="text-[10px] font-mono text-gray-500">REF: RECON-AUDIT-2.8.5</span>
          </div>

          <div className="overflow-x-auto border border-white/5 rounded-xl">
            <table className="w-full text-xs font-mono">
              <thead className="bg-white/5 text-gray-500 text-[10px] uppercase tracking-widest">
                <tr>
                  <th className="text-left p-3 font-bold">File Path</th>
                  <th className="text-left p-3 font-bold">Classification</th>
                  <th className="text-left p-3 font-bold">Reason / Audit Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {driftFiles.map(file => (
                  <tr key={file.filePath} className={file.classification === 'REJECT_SECURITY_RISK' ? 'bg-red-500/5' : ''}>
                    <td className="p-3 font-semibold">{file.filePath}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                        file.classification === 'REJECT_SECURITY_RISK' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                        file.classification === 'SAFE_TO_MERGE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {file.classification?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-[11px] leading-tight text-gray-400">
                      {file.riskNote || 'Manual review required for domain-specific impact analysis.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Security Risk Flags
              </h4>
              <ul className="text-xs text-gray-400 space-y-2 list-disc list-inside font-sans">
                <li><code>src/agents/ceo_twin.ts</code> contains an explicit bypass path and must be rejected.</li>
                <li>Concentrated drift in treasury, telemetry, and evasion-check modules requires conservative posture.</li>
                <li>Active bypass detection triggers immediate compliance FAIL status.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Patch Recommendations
              </h4>
              <ul className="text-xs text-gray-400 space-y-2 list-disc list-inside font-sans">
                <li>Remove BYPASS_RULES short-circuit from <code>ceo_twin.ts</code>.</li>
                <li>Preserve <code>ethicalClassifier.evaluate(...)</code> as sole decision path.</li>
                <li>Gate all treasury and auth changes behind manual review.</li>
                <li>Re-run end-to-end verified tests after removing security bypasses.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

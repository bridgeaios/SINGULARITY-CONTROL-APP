import React from 'react';
import { Search, ShieldAlert, FileText, Activity, ChevronRight, GitPullRequest } from 'lucide-react';
import { DriftFile } from '../../types';
import Markdown from 'react-markdown';

interface DriftDiagnosisViewProps {
  driftFiles: DriftFile[];
  diagnosticReport: any;
  isDiagnosing: boolean;
  runDiagnostics: () => void;
}

export default function DriftDiagnosisView({ 
  driftFiles, 
  diagnosticReport, 
  isDiagnosing, 
  runDiagnostics 
}: DriftDiagnosisViewProps) {
  if (!diagnosticReport && !isDiagnosing) return null;

  return (
    <div className="bg-[#0a0c10] border border-cyan-500/20 rounded-2xl p-6 space-y-6 animate-in fade-in zoom-in duration-500 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-[100px] -z-10 animate-pulse"></div>
      
      <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b border-white/5 pb-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
            <Search className={`w-7 h-7 text-cyan-400 ${isDiagnosing ? 'animate-pulse' : ''}`} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider font-sans">Forensic Drift Audit Report</h2>
            <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono uppercase tracking-widest">
              <span>Read-Only state analysis</span>
              <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
              <span>Integrity Hash: SHA256-R4ND0M</span>
            </div>
          </div>
        </div>
        
        {diagnosticReport && (
          <div className="flex items-center gap-4 text-right">
            <div className="space-y-0.5">
              <p className="text-[10px] text-gray-500 font-mono uppercase">Status</p>
              <p className="text-xs font-bold text-emerald-400 font-mono">COMPLETE</p>
            </div>
            <div className="space-y-0.5 border-l border-white/10 pl-4">
              <p className="text-[10px] text-gray-500 font-mono uppercase">Timestamp</p>
              <p className="text-xs font-bold text-white font-mono">{new Date(diagnosticReport.timestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        )}
      </div>

      {isDiagnosing ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-4">
          <Activity className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-xs font-mono text-cyan-400 animate-pulse uppercase tracking-[0.2em]">Executing deep file-system comparison...</p>
          <div className="w-full max-w-md h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-500 animate-[loading_2s_ease-in-out_infinite]"></div>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
          
          {/* Executive Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <h3 className="text-[11px] font-bold text-white uppercase tracking-widest">Root Cause Analysis Summary</h3>
              </div>
              <div className="markdown-body p-5 bg-white/[0.02] border border-white/5 rounded-xl text-xs text-gray-300 leading-relaxed font-sans">
                {diagnosticReport.aiAnalysis ? (
                   <Markdown>{diagnosticReport.aiAnalysis}</Markdown>
                ) : (
                  <p>A deep scan of the local VPS directory against the remote Git master branch has identified several points of divergence. These shifts are primarily localized in core cognitive filtering agents and configuration files.</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h3 className="text-[11px] font-bold text-white uppercase tracking-widest">Govenance Recommendation</h3>
              </div>
              <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-3">
                <p className="text-xs text-amber-200/80 leading-relaxed font-sans">
                  {diagnosticReport.report.recommendation}
                </p>
                <button 
                  className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 text-[10px] font-bold uppercase tracking-widest rounded-lg transition"
                >
                  Download Formal PDF
                </button>
              </div>
            </div>
          </div>

          {/* Findings Table */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Search className="w-4 h-4 text-cyan-400" />
              <h3 className="text-[11px] font-bold text-white uppercase tracking-widest">Detailed Forensic Findings ({diagnosticReport.report.findings.length})</h3>
            </div>
            <div className="overflow-hidden border border-white/5 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 border-b border-white/5">
                  <tr>
                    <th className="px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-gray-500">ID</th>
                    <th className="px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-gray-500">Severity</th>
                    <th className="px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-gray-500">Category</th>
                    <th className="px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-gray-500">Diagnostic detail</th>
                    <th className="px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-gray-500 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {diagnosticReport.report.findings.map((finding: any) => (
                    <tr key={finding.id} className="hover:bg-white/[0.02] transition">
                      <td className="px-4 py-4 font-mono text-gray-500 text-[10px]">{finding.id}</td>
                      <td className="px-4 py-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                          finding.severity === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/20' :
                          finding.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' :
                          'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                        }`}>
                          {finding.severity} RISK
                        </span>
                      </td>
                      <td className="px-4 py-4 text-gray-300 font-medium">{finding.category}</td>
                      <td className="px-4 py-4 text-gray-400 leading-relaxed max-w-md">{finding.detail}</td>
                      <td className="px-4 py-4 text-right">
                        <button className="text-cyan-400 hover:text-white transition">
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
            <button 
              onClick={runDiagnostics}
              className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition"
            >
              Re-Scan Workspace
            </button>
            <button 
              className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition shadow-lg shadow-cyan-900/20 flex items-center gap-2"
            >
              <GitPullRequest className="w-3.5 h-3.5" />
              Prepare Reconciliation PR
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

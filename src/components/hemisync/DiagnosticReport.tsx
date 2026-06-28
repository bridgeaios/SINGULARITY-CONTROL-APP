import React from 'react';
import { Search, FileCode, Sparkles, AlertTriangle } from 'lucide-react';

interface DiagnosticReportProps {
  diagnosticReport: any;
  setDiagnosticReport: (report: any) => void;
}

export default function DiagnosticReport({ 
  diagnosticReport, 
  setDiagnosticReport 
}: DiagnosticReportProps) {
  if (!diagnosticReport) return null;

  return (
    <div className="bg-[#0c1420] border border-cyan-500/20 rounded-2xl p-6 space-y-6 animate-in fade-in zoom-in duration-300 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4">
        <button 
          onClick={() => setDiagnosticReport(null)}
          className="text-gray-500 hover:text-white transition cursor-pointer"
        >
          <FileCode className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0">
            <Search className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white uppercase tracking-wider">Forensic Drift Diagnostic Report</h3>
            <p className="text-[10px] text-gray-400 font-mono uppercase tracking-[0.2em]">Runtime State vs. Git Master Comparison</p>
            <p className="text-[9px] text-gray-500 font-mono">Report ID: {Math.random().toString(36).substring(7).toUpperCase()} | Timestamp: {new Date(diagnosticReport.report.timestamp).toLocaleString()}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-1 rounded border border-cyan-800/20 uppercase font-bold tracking-widest">Read-Only Scan</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {diagnosticReport.report.findings.map((finding: any) => (
          <div key={finding.id} className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                finding.severity === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/20' :
                finding.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' :
                'bg-blue-500/20 text-blue-400 border border-blue-500/20'
              }`}>
                {finding.severity} Risk
              </span>
              <span className="text-[10px] text-gray-500 font-mono">{finding.category}</span>
            </div>
            <p className="text-xs text-gray-300 leading-snug">{finding.detail}</p>
          </div>
        ))}
      </div>

      {diagnosticReport.aiAnalysis && (
        <div className="bg-cyan-500/5 border border-cyan-500/10 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Gemini AI Forensic Deep Analysis</h4>
          </div>
          <div className="text-xs text-gray-300 leading-relaxed italic whitespace-pre-wrap font-sans">
            {diagnosticReport.aiAnalysis}
          </div>
        </div>
      )}

      <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
        <div className="text-xs">
          <span className="text-amber-400 font-bold uppercase mr-2">Recommendation:</span>
          <span className="text-gray-300">{diagnosticReport.report.recommendation}</span>
        </div>
      </div>
    </div>
  );
}

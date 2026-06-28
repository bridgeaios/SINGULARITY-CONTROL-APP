import React, { useState } from 'react';
import { Target, TrendingUp, ShieldCheck, Wallet, GitBranch, Database, FileCheck, CheckCircle, RefreshCw } from 'lucide-react';
import CountUp from '../common/CountUp';
import { fetchJson } from '../../utils/fetchHelper.js';

interface StrategicScorecardProps {
  scores: {
    consolidated: number;
    platform: number;
    aiStudio: number;
    dashboard: number;
    treasury: number;
    hemisync: number;
    knowledgeLayer: number;
  };
}

export default function StrategicScorecard({ scores }: StrategicScorecardProps) {
  const [isIssuing, setIsIssuing] = useState(false);
  const [certificate, setCertificate] = useState<any>(null);

  const handleIssueCertificate = async () => {
    setIsIssuing(true);
    try {
      const data = await fetchJson<any>('/api/readiness/issue-certificate', { method: 'POST' });
      if (data?.success) {
        setCertificate(data.certificate);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsIssuing(false);
    }
  };

  const metrics = [
    { label: "Core Platform", value: scores.platform, icon: ShieldCheck, color: "text-emerald-400" },
    { label: "AI Studio Plane", value: scores.aiStudio, icon: Target, color: "text-cyan-400" },
    { label: "Treasury Health", value: scores.treasury, icon: Wallet, color: "text-amber-400" },
    { label: "Git Alignment", value: scores.hemisync, icon: GitBranch, color: "text-indigo-400" },
    { label: "Vector Memory", value: scores.knowledgeLayer, icon: Database, color: "text-purple-400" },
    { label: "Active Telemetry", value: scores.dashboard, icon: TrendingUp, color: "text-pink-400" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-2 bg-[#0a0c10] border border-white/10 rounded-2xl p-6 flex flex-col justify-center relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
          <TrendingUp className="w-24 h-24 text-cyan-400" />
        </div>
        
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-[0.2em]">Consolidated Readiness</span>
          {certificate ? (
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[9px] text-emerald-400 font-bold uppercase animate-in fade-in zoom-in">
              <CheckCircle className="w-3 h-3" />
              Certified Penultimate
            </div>
          ) : (
            <button 
              onClick={handleIssueCertificate}
              disabled={isIssuing || scores.consolidated < 95}
              className="px-3 py-1 bg-white/5 hover:bg-white/10 disabled:opacity-30 border border-white/10 rounded text-[9px] text-gray-400 hover:text-white font-bold uppercase transition flex items-center gap-1.5"
            >
              {isIssuing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <FileCheck className="w-3 h-3" />}
              Issue Certificate
            </button>
          )}
        </div>

        <div className="flex items-end gap-3 mb-4">
          <div className="text-6xl font-black text-white tracking-tighter leading-none">
            <CountUp value={scores.consolidated} decimals={1} />
            <span className="text-2xl text-cyan-500 ml-1">%</span>
          </div>
          <div className="text-[11px] font-mono text-emerald-400 font-bold mb-1.5 uppercase flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +0.4% Drift Fix
          </div>
        </div>
        
        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-cyan-500 via-emerald-500 to-cyan-500 h-2 rounded-full transition-all duration-1000" 
            style={{ width: `${scores.consolidated}%` }}
          ></div>
        </div>
        
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-[11px] text-gray-500 leading-relaxed font-sans max-w-sm">
            {certificate 
              ? `System certified on ${new Date(certificate.timestamp).toLocaleDateString()} by ${certificate.issuer}. Reference ID: ${certificate.id}`
              : "Aggregated readiness score across all BridgeAI subsystems. A score above 95% indicates mission-critical production stability."}
          </p>
          {certificate && (
            <div className="text-[9px] font-mono text-gray-600 truncate max-w-[120px]">
              Sig: {certificate.signature}
            </div>
          )}
        </div>
      </div>

      {metrics.slice(0, 2).map((m, i) => (
        <div key={i} className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-white/20 transition">
          <div className="flex justify-between items-start">
            <div className={`p-2 rounded-xl bg-white/5 ${m.color}`}>
              <m.icon className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-mono text-gray-500 font-bold uppercase tracking-wider">Metric ID: {(m.label || '').split(' ')[0] || 'ID'}</span>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-1"><CountUp value={m.value} />%</div>
            <div className="text-[11px] text-gray-400 font-medium uppercase tracking-wide">{m.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

import React from 'react';
import { ShieldCheck, Wallet, GitBranch, Database } from 'lucide-react';
import CountUp from '../common/CountUp';

interface OperationalIndicatorsProps {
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

export default function OperationalIndicators({ scores }: OperationalIndicatorsProps) {
  const metrics = [
    { label: "Treasury Health", value: scores.treasury, icon: Wallet, color: "text-amber-400" },
    { label: "Git Alignment", value: scores.hemisync, icon: GitBranch, color: "text-indigo-400" },
    { label: "Vector Memory", value: scores.knowledgeLayer, icon: Database, color: "text-purple-400" },
    { label: "Platform Core", value: scores.platform, icon: ShieldCheck, color: "text-emerald-400" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((m, i) => (
        <div key={i} className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-white/20 transition">
          <div className="flex justify-between items-start">
            <div className={`p-2 rounded-xl bg-white/5 ${m.color}`}>
              <m.icon className="w-5 h-5" />
            </div>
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

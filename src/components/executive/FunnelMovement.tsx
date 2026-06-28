import React from 'react';
import { Users, UserPlus, Target, CheckCircle, TrendingUp, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface FunnelData {
  visitors: number;
  leads: number;
  nurtured: number;
  closed: number;
}

interface FunnelMovementProps {
  funnel: FunnelData;
}

export default function FunnelMovement({ funnel }: FunnelMovementProps) {
  const stages = [
    { label: 'Market Reach', value: funnel.visitors, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10', desc: 'Total tracked traffic from campaigns' },
    { label: 'Lead Ingestion', value: funnel.leads, icon: UserPlus, color: 'text-indigo-400', bg: 'bg-indigo-400/10', desc: 'Identified opportunities' },
    { label: 'AI Nurturing', value: funnel.nurtured, icon: Target, color: 'text-purple-400', bg: 'bg-purple-400/10', desc: 'Autonomously qualified leads' },
    { label: 'Closed Revenue', value: funnel.closed, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10', desc: 'Finalized contracts' },
  ];

  const conversionRate = ((funnel.closed / funnel.leads) * 100).toFixed(1);

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Live Lead Flow Movement
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">Real-time Acquisition Pipeline</p>
        </div>
        <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[10px] font-bold text-emerald-400 uppercase tracking-widest animate-pulse">
          Conversion: {conversionRate}%
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
        {stages.map((stage, idx) => (
          <div key={idx} className="relative group">
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/10 transition-colors space-y-3">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${stage.bg} ${stage.color}`}>
                  <stage.icon className="w-4 h-4" />
                </div>
                <div className="text-[10px] font-mono text-gray-600 font-bold">ST-0{idx + 1}</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white tracking-tighter">{stage.value.toLocaleString()}</div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{stage.label}</div>
              </div>
              <p className="text-[9px] text-gray-600 font-medium leading-tight h-6">{stage.desc}</p>
            </div>
            
            {idx < stages.length - 1 && (
              <div className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-white/10 group-hover:text-white/30 transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px]">
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Agent Outreach: ACTIVE
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            Nurture Swarm: 14 Threads
          </div>
        </div>
        <button className="text-cyan-400 font-bold uppercase hover:underline transition">View Full CRM Insights</button>
      </div>
    </div>
  );
}

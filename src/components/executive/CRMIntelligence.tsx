import React, { useState, useEffect } from 'react';
import { Target, Users, ArrowRight, TrendingUp, DollarSign, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { fetchJson } from '../../utils/fetchHelper.js';

export default function CRMIntelligence() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCRM = async () => {
      try {
        const res = await fetchJson<any>('/api/crm/movement');
        if (res) setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCRM();
  }, []);

  if (loading) return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 h-64 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
    </div>
  );

  if (!data) return null;

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            CRM Intelligence Movement
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">Active Opportunity Progression</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-gray-500">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            Conversion: {data.summary.conversion_rate}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {data.funnel.map((stage: any, idx: number) => (
          <div key={idx} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
            <div className="text-[9px] text-gray-600 font-bold uppercase tracking-tighter">{stage.status}</div>
            <div className="text-lg font-black text-white tracking-tighter">{stage.count}</div>
            {stage.value > 0 && (
              <div className="text-[9px] text-emerald-400 font-mono">${(stage.value / 1000).toFixed(0)}k</div>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Recent Movement Evidence</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.recent_activity.map((act: any) => (
            <div key={act.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex items-center gap-4 group hover:border-white/10 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                {act.type === 'WON' ? <DollarSign className="w-5 h-5" /> : <Users className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <div className="text-[11px] text-white font-bold">{act.lead}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] text-gray-500 uppercase font-bold">{act.type}</span>
                  {act.from && (
                    <div className="flex items-center gap-1 text-[9px] text-gray-600">
                      <span>{act.from}</span>
                      <ArrowRight className="w-2 h-2" />
                      <span className="text-white">{act.to}</span>
                    </div>
                  )}
                  {act.value && <span className="text-[9px] text-emerald-400 font-mono">${act.value}</span>}
                </div>
              </div>
              <div className="text-[9px] text-gray-600 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

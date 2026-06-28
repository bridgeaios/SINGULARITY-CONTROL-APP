import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { History, FileText } from 'lucide-react';
import CountUp from '../common/CountUp';

interface ReadinessSnapshot {
  timestamp: string;
  score: number;
  hash: string;
  memo: string;
}

interface ReadinessLedgerProps {
  history: ReadinessSnapshot[];
}

export default function ReadinessLedger({ history }: ReadinessLedgerProps) {
  // Format history for chart
  const chartData = [...history].reverse().map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score: h.score
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Historical Trend */}
      <div className="lg:col-span-2 bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Readiness Historical Drift</h3>
          </div>
          <div className="text-[10px] font-mono text-gray-500 uppercase font-black px-2 py-0.5 border border-white/5 rounded-full">
            Archive Mode: Continuous
          </div>
        </div>

        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#4b5563" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                dy={10}
              />
              <YAxis 
                domain={[80, 100]} 
                stroke="#4b5563" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0a0c10', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#06b6d4' }}
              />
              <Area 
                type="monotone" 
                dataKey="score" 
                stroke="#06b6d4" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorScore)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Snapshot Ledger */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Readiness Ledger</h3>
        </div>

        <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
          {history.length > 0 ? (
            history.map((snap, i) => (
              <div key={i} className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2 hover:border-white/10 transition group">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest"><CountUp value={snap.score} decimals={1} />% READINESS</span>
                  <span className="text-[9px] font-mono text-gray-500">{new Date(snap.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="text-[11px] text-gray-300 font-sans leading-tight line-clamp-2 italic">"{snap.memo}"</div>
                <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/[0.03]">
                  <span className="text-[8px] font-mono text-gray-600 truncate max-w-[120px] uppercase tracking-tighter">SIG: {snap.hash}</span>
                  <span className="text-[8px] font-mono text-cyan-500 font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition">Verified</span>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-600">
                <History className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono text-gray-600 uppercase tracking-widest">No Archival Ledger Found</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

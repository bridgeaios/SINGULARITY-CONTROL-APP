import React from 'react';
import { TrendingUp, CheckCircle2, Activity, Coins, ShieldCheck, Workflow, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import CountUp from '../common/CountUp';
import LiquidityForecast from '../executive/LiquidityForecast';

interface TreasuryOverviewProps {
  safeMilestones: any[];
  safeSettlements: any[];
  safeTotalSettled: number;
  safeAllocations: any;
  governedSummary: any;
  forecast?: any;
}

export default function TreasuryOverview({ safeMilestones, safeSettlements, safeTotalSettled, safeAllocations, governedSummary, forecast }: TreasuryOverviewProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 lg:grid-cols-3 gap-5"
    >
      <div className="lg:col-span-2 space-y-5">
        {/* Liquidity Forecast */}
        {forecast && (
          <motion.div variants={itemVariants}>
            <LiquidityForecast forecast={forecast} />
          </motion.div>
        )}

        {/* Milestone Tracker */}
        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Strategic Milestones</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {safeMilestones.map((m: any) => {
              const progress = Math.min(100, Math.floor((m.current / m.target) * 100));
              return (
                <div key={m.id} className="bg-white/[0.02] border border-white/5 p-3.5 rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-[11px] font-bold text-white tracking-tight">{m.name}</h4>
                      <p className="text-[9px] text-gray-500 uppercase font-mono mt-0.5">{progress}% Complete</p>
                    </div>
                    {m.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Activity className="w-4 h-4 text-cyan-500/40 animate-pulse" />}
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full bg-cyan-500" 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Settlement History */}
        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <Coins className="w-4 h-4 text-cyan-400" />
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Settlement Ledger</h3>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">Observed: <CountUp value={governedSummary?.observedSettlementCount || 0} /></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px] font-mono">
              <thead className="bg-white/5 border-b border-white/5 text-gray-600 uppercase tracking-widest text-[9px] font-bold">
                <tr>
                  <th className="px-3 py-2">ID</th>
                  <th className="px-3 py-2">Gateway</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {safeSettlements.map((s: any) => (
                  <tr key={s.id} className="hover:bg-white/[0.01]">
                    <td className="px-3 py-2.5 text-gray-500">{s.id.slice(0, 8)}</td>
                    <td className="px-3 py-2.5 text-white font-bold">{s.source}</td>
                    <td className="px-3 py-2.5 text-cyan-400"><CountUp value={s.amount ?? 0} isCurrency={true} /></td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase border ${
                        s.status === 'settled' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-amber-400 border-amber-500/20 bg-amber-500/10'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      <div className="space-y-5">
        {/* Guardrails */}
        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Guardrails</h3>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Real Money Mode', value: 'ACTIVE', color: 'text-emerald-500' },
              { label: 'Withdrawal Lock', value: governedSummary?.withdrawalBlockState || 'BLOCKED', color: governedSummary?.withdrawalBlockState === 'ALLOWED' ? 'text-blue-400' : 'text-amber-500' },
              { label: 'Treasury Seal', value: governedSummary?.treasuryStatus || 'SEALED', color: governedSummary?.treasuryStatus === 'ACTIVE' ? 'text-emerald-400' : 'text-indigo-400' }
            ].map((flag, i) => (
              <div key={i} className="flex justify-between items-center p-2.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[10px] text-gray-500 uppercase font-mono">{flag.label}</span>
                <span className={`text-[10px] font-bold ${flag.color}`}>{flag.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Observer */}
        <motion.div variants={itemVariants} className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <Workflow className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">Observer Gateway</h3>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] text-gray-500 uppercase font-mono leading-relaxed">
              Scanning PayFast Settlement API for verified clearance records.
            </p>
            <div className="p-2.5 bg-black/40 border border-emerald-500/20 rounded-xl flex items-center justify-between">
              <span className="text-[9px] font-bold text-gray-600 uppercase">Settlement Rate</span>
              <span className="text-[10px] font-mono font-bold text-emerald-400"><CountUp value={governedSummary?.settlementProgress || 0} suffix="%" /></span>
            </div>
          </div>
        </motion.div>

        {/* Allocations */}
        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Split Allocation</h3>
          </div>
          <div className="space-y-4">
            <div className="flex h-1.5 rounded-full overflow-hidden bg-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '40%' }}
                transition={{ duration: 1, delay: 0.5 }}
                className="bg-cyan-500" 
              />
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '30%' }}
                transition={{ duration: 1, delay: 0.7 }}
                className="bg-indigo-500" 
              />
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '30%' }}
                transition={{ duration: 1, delay: 0.9 }}
                className="bg-emerald-500" 
              />
            </div>
            <div className="space-y-1.5">
              {(safeAllocations?.activeAllocationList ?? []).map((a: any, i: number) => (
                <div key={i} className="flex justify-between items-center text-[10px] p-2 bg-white/[0.01] rounded-lg border border-white/5">
                  <span className="text-gray-500 font-bold uppercase tracking-tight">{a.label}</span>
                  <span className="text-white font-mono font-bold">{a.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

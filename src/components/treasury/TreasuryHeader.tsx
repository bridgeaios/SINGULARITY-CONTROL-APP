import React, { useState, useEffect } from 'react';
import { Scale, RefreshCw, DollarSign, TrendingUp, Activity, Lock, ShieldCheck, Zap } from 'lucide-react';
import { motion, useSpring, useTransform, animate, AnimatePresence } from 'motion/react';
import { fetchJson } from '../../utils/fetchHelper.js';

import CountUp from '../common/CountUp';

interface TreasuryHeaderProps {
  safeSummary: any;
  governedSummary: any;
  handleRefresh: () => void;
}

export default function TreasuryHeader({ safeSummary, governedSummary, handleRefresh }: TreasuryHeaderProps) {
  return (
    <div className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none group-hover:opacity-[0.06] transition-opacity">
        <Scale className="w-64 h-64 text-indigo-400" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)] ${
              governedSummary?.runtimeHealth === 'HEALTHY' ? 'bg-emerald-500' : 'bg-rose-500'
            }`} />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-500">
              {governedSummary?.treasuryStatus === 'SEALED' ? 'Cold Ledger Sealed' : 'Hot Ledger Active'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Treasury Control Center
            {governedSummary?.stage2AState === 'GOVERNED' && (
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] uppercase tracking-tighter border border-emerald-500/20">
                Governed 2A
              </span>
            )}
          </h2>
          <p className="text-[11px] text-gray-500 max-w-2xl leading-relaxed">
            Autonomous multi-signature vault tracking commerce settlements and founder distributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Economic Anchor</p>
            <p className="text-[10px] font-mono text-cyan-400 font-bold">{governedSummary?.economicAnchor || 'A7B8C9D0E1F2'}</p>
          </div>
          
          <AnimatePresence>
            {governedSummary?.treasuryStatus === 'SEALED' && (
              <motion.button 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={async () => {
                  try {
                    await fetchJson('/api/treasury/unseal', { method: 'POST' });
                    handleRefresh();
                  } catch (err) { console.error(err); }
                }}
                className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                Unblock Treasury
              </motion.button>
            )}
          </AnimatePresence>

          <button 
            onClick={handleRefresh}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-[10px] font-bold uppercase tracking-widest text-gray-300 rounded-xl border border-white/5 transition-all cursor-pointer group/btn"
          >
            <RefreshCw className="w-3.5 h-3.5 group-hover/btn:rotate-180 transition-transform duration-500" />
            Sync Ledger
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative z-10">
        {[
          { label: 'Holdings', val: governedSummary?.balanceUsd || safeSummary.balanceUsd, icon: DollarSign, color: 'text-cyan-400', sub: 'Aggregated Balance' },
          { label: 'Monthly Rev', val: safeSummary.monthlyRevenue, icon: TrendingUp, color: 'text-emerald-400', sub: 'Pipeline Yield' },
          { label: 'Settlement', val: governedSummary?.settlementProgress || 0, icon: ShieldCheck, color: 'text-blue-400', sub: `Observed: ${governedSummary?.observedSettlementCount || 0}`, isPercent: true },
          { label: 'Drift Queue', val: governedSummary?.driftQueueCounts || 0, icon: Activity, color: 'text-amber-400', sub: 'Pending Review', isRaw: true },
          { 
            label: 'Vault Status', 
            val: governedSummary?.treasuryStatus || (safeSummary.flags.treasury_sealed ? 'SEALED' : 'ACTIVE'), 
            icon: Lock, 
            color: governedSummary?.treasuryStatus === 'SEALED' ? 'text-indigo-400' : 'text-emerald-400', 
            sub: governedSummary?.withdrawalBlockState === 'BLOCKED' ? 'Withdrawals Blocked' : 'Withdrawals Allowed', 
            isStatus: true 
          }
        ].map((kpi, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-2 group/kpi hover:border-white/20 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500">{kpi.label}</span>
              <kpi.icon className={`w-3.5 h-3.5 ${kpi.color} group-hover/kpi:scale-110 transition-transform`} />
            </div>
            <div className={`text-xl font-mono font-bold ${kpi.isStatus ? 'text-indigo-300' : 'text-white'}`}>
              {kpi.isStatus ? kpi.val : (
                <CountUp 
                  value={typeof kpi.val === 'number' ? kpi.val : parseFloat(kpi.val as string) || 0} 
                  isCurrency={!kpi.isPercent && !kpi.isRaw}
                  isPercent={kpi.isPercent}
                />
              )}
            </div>
            <p className="text-[9px] text-gray-600 font-mono uppercase">{kpi.sub}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

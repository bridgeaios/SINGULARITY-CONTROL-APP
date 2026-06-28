import React from 'react';
import { motion } from 'motion/react';
import { BusinessMetrics, Campaign } from '../../types';
import { DollarSign, Link2, TrendingUp, Users } from 'lucide-react';
import CountUp from '../common/CountUp';

interface FunnelAnalyticsProps {
  businessMetrics: BusinessMetrics;
  campaigns: Campaign[];
  economicAnchor?: string | null;
}

export default function FunnelAnalytics({ businessMetrics, campaigns, economicAnchor }: FunnelAnalyticsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-1">Lead Sourcing Funnel</h3>
        <p className="text-[11px] text-gray-500 mb-6 font-mono">Real-time LeadGen Campaign conversion counts.</p>

        <div className="space-y-4">
          {[
            { label: 'Total Visitors (Initial Scan)', value: businessMetrics.leadFunnel.visitors, color: 'from-cyan-500 to-blue-500', width: '100%' },
            { label: 'Validated Leads', value: businessMetrics.leadFunnel.leads, color: 'bg-cyan-500', width: `${(businessMetrics.leadFunnel.leads / businessMetrics.leadFunnel.visitors) * 100}%`, animate: true },
            { label: 'Nurtured Leads (Emailed)', value: businessMetrics.leadFunnel.nurtured, color: 'bg-blue-500', width: `${(businessMetrics.leadFunnel.nurtured / businessMetrics.leadFunnel.visitors) * 100}%` },
            { label: 'Closed Opportunities', value: businessMetrics.leadFunnel.closed, color: 'bg-emerald-500', width: `${(businessMetrics.leadFunnel.closed / businessMetrics.leadFunnel.visitors) * 100}%` }
          ].map((item, i) => (
            <div key={i}>
              <div className="flex justify-between text-[11px] mb-1 font-mono">
                <span className="text-gray-450">{item.label}</span>
                <span className="text-white font-bold"><CountUp value={item.value} /></span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded overflow-hidden">
                <div className={`${item.color} h-full rounded ${item.animate ? 'animate-pulse' : ''}`} style={{ width: item.width }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-white/5">
          <div className="flex items-center justify-between p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-lg">
                <Link2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-white uppercase tracking-tight">Economic Convergence Proof</p>
                <p className="text-[9px] text-emerald-400/70 font-mono">Verified link to Central Treasury Ledger</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-emerald-400 font-mono">
                <CountUp 
                  value={businessMetrics.monthlyRevenue / Math.max(1, businessMetrics.leadFunnel.closed)} 
                  isCurrency={true} 
                  decimals={2} 
                />
              </p>
              <div className="flex items-center justify-end gap-1.5 mt-0.5">
                <span className="text-[8px] text-gray-500 uppercase font-mono tracking-tighter">Yield/Close</span>
                {economicAnchor ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-1.5 group/anchor cursor-help"
                    title="Cryptographic Economic Anchor"
                  >
                    <span className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)] animate-pulse"></span>
                    <span className="text-[8px] text-emerald-400 font-bold font-mono tracking-widest group-hover:text-white transition-colors">{economicAnchor}</span>
                    <span className="text-[7px] text-emerald-500/50 uppercase font-bold tracking-tighter">Live</span>
                  </motion.div>
                ) : (
                  <span className="text-[8px] text-gray-700 font-bold font-mono uppercase">Offline</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-1">Active Sourced Campaigns</h3>
        <p className="text-[11px] text-gray-500 mb-6 font-mono">Direct revenue capture attribution matrices.</p>

        <div className="space-y-3">
          {campaigns.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-2.5 hover:bg-white/5 rounded-xl border border-transparent hover:border-white/10 transition">
              <div>
                <h4 className="text-xs font-semibold text-gray-200">{c.name}</h4>
                <p className="text-[10px] text-gray-500 font-mono uppercase mt-0.5">Status: {c.status} | Lead Rate: {c.conversionRate}%</p>
              </div>
              <div className="text-right font-mono text-xs">
                <p className="text-green-400 font-bold">${c.revenue}</p>
                <p className="text-gray-500 text-[10px] mt-0.5">Cost: ${c.cost}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

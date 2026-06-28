import React from 'react';
import { DollarSign, ArrowUp, Cpu } from 'lucide-react';
import { BusinessMetrics, SystemMetrics } from '../../types';
import CountUp from '../common/CountUp';

interface BentoMetricsProps {
  businessMetrics: BusinessMetrics;
  systemMetrics: SystemMetrics;
  nonTechMode: boolean;
  governedTreasury?: any;
}

export default function BentoMetrics({ businessMetrics, systemMetrics, nonTechMode, governedTreasury }: BentoMetricsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Treasury Metrics Card */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:border-white/20 transition-all">
        <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity">
          <DollarSign className="w-24 h-24 text-cyan-400" />
        </div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase">Central Treasury Ledger</span>
          {governedTreasury?.stage2AState === 'GOVERNED' && (
            <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">
              <div className="w-1 h-1 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-tighter">Governed 2A</span>
            </div>
          )}
        </div>
        <h3 className="text-2xl font-bold font-mono text-white mt-1">
          <CountUp 
            value={governedTreasury?.balanceUsd || businessMetrics.treasuryTotal} 
            isCurrency={true} 
            decimals={2} 
          />
        </h3>
        <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-3 font-mono">
          <ArrowUp className="w-3 h-3" />
          <span>+18.4% this cycle</span>
        </div>
        {nonTechMode && (
          <p className="mt-2 text-[11px] text-gray-400 leading-normal border-t border-white/5 pt-2">
            💼 <strong>Your central bank account:</strong> Holds all income generated from lead sales, minus computing bills.
          </p>
        )}
      </div>

      {/* Swarm Quality Metrics Card */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5">
        <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase">Swarm Latency & Utilization</span>
        <h3 className="text-2xl font-bold font-mono text-white mt-1">
          <CountUp value={businessMetrics.swarmHealth.queueLatency} suffix="ms" />
        </h3>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
          <span>Utilization: <CountUp value={businessMetrics.swarmHealth.workerUtilization} suffix="%" /></span>
          <span className="text-cyan-400 font-bold">Profitability: <CountUp value={businessMetrics.swarmHealth.profitability} suffix="/100" /></span>
        </div>
        {nonTechMode && (
          <p className="mt-2 text-[11px] text-gray-400 leading-normal border-t border-white/5 pt-2">
            ⚡ <strong>Server speed:</strong> How fast background processes and agents talk. Lower latency (closer to 1ms) is better!
          </p>
        )}
      </div>

      {/* System CPU Usage */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5">
        <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase">VPS CPU Profile</span>
        <h3 className="text-2xl font-bold font-mono text-white mt-1 flex items-baseline gap-1">
          <CountUp value={systemMetrics.cpuUsage} decimals={1} suffix="%" />
          <span className="text-[10px] text-gray-500 font-normal">active cores</span>
        </h3>
        
        <div className="w-full bg-white/5 h-1.5 rounded-full mt-3.5 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ${
              systemMetrics.cpuUsage > 80 ? 'bg-red-500' : systemMetrics.cpuUsage > 50 ? 'bg-amber-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500'
            }`}
            style={{ width: `${systemMetrics.cpuUsage}%` }}
          />
        </div>
        {nonTechMode && (
          <p className="mt-2 text-[11px] text-gray-400 leading-normal border-t border-white/5 pt-2">
            🧠 <strong>Brainpower usage:</strong> Represents CPU workload. High percentages mean deep analytics are occurring.
          </p>
        )}
      </div>

      {/* Leadgen Conversion rate */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5">
        <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase">Funnel Closure Velocity</span>
        <h3 className="text-2xl font-bold font-mono text-white mt-1">
          <CountUp value={(businessMetrics.leadFunnel.closed / businessMetrics.leadFunnel.leads) * 100} decimals={1} suffix="%" />
        </h3>
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400 justify-between">
          <span>Leads: <CountUp value={businessMetrics.leadFunnel.leads} /></span>
          <span>Closed: <CountUp value={businessMetrics.leadFunnel.closed} suffix=" caps" /></span>
        </div>
        {nonTechMode && (
          <p className="mt-2 text-[11px] text-gray-400 leading-normal border-t border-white/5 pt-2">
            🎯 <strong>Conversion success:</strong> The percentage of validated sales targets that successfully converted.
          </p>
        )}
      </div>
    </div>
  );
}

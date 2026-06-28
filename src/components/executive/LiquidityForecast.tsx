import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownRight, Clock, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface LiquidityForecastData {
  currentFunds: number;
  expectedReceivables: number;
  scheduledObligations: number;
  forecastCashFlow: number;
  runwayDays: number;
  lastUpdated: string;
}

interface LiquidityForecastProps {
  forecast: LiquidityForecastData;
}

export default function LiquidityForecast({ forecast }: LiquidityForecastProps) {
  if (!forecast) return null;

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Wallet className="w-4 h-4 text-cyan-400" />
            Liquidity Forecast Engine
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">Active Cash Flow Simulation</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-600 font-mono">
          <Clock className="w-3 h-3" />
          Last Sync: {new Date(forecast.lastUpdated).toLocaleTimeString()}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
          <div className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Available Liquidity</div>
          <div className="text-xl font-black text-white tracking-tighter">${forecast.currentFunds.toLocaleString()}</div>
        </div>
        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
          <div className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Expected Receivables</div>
          <div className="text-xl font-black text-emerald-400 tracking-tighter flex items-center gap-1">
            <ArrowUpRight className="w-4 h-4" />
            ${forecast.expectedReceivables.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
          <div className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Scheduled Obligations</div>
          <div className="text-xl font-black text-red-400 tracking-tighter flex items-center gap-1">
            <ArrowDownRight className="w-4 h-4" />
            ${forecast.scheduledObligations.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
          <div className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Treasury Runway</div>
          <div className="text-xl font-black text-cyan-400 tracking-tighter flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {forecast.runwayDays} Days
          </div>
        </div>
      </div>

      <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Forecasted Net Cash Flow</span>
          <span className="text-[10px] font-mono text-white font-bold">${forecast.forecastCashFlow.toLocaleString()}</span>
        </div>
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '75%' }}
            className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400"
          ></motion.div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px]">
        <div className="text-gray-500 italic">Connected to CRM Sales Funnel & Google MCP.</div>
        <button className="text-indigo-400 font-bold uppercase hover:underline">View Ledger Analysis</button>
      </div>
    </div>
  );
}

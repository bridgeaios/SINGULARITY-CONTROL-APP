import React from 'react';

interface TreasurySimulatorProps {
  simUbi: number;
  setSimUbi: (val: number) => void;
  simLeads: number;
  setSimLeads: (val: number) => void;
  simConversion: number;
  setSimConversion: (val: number) => void;
  simulatedMonthlyRevenue: number;
  simulatedTotalBurn: number;
  simulatedNetRevenue: number;
  simulatedTreasuryDuration: string;
}

export default function TreasurySimulator({
  simUbi, setSimUbi,
  simLeads, setSimLeads,
  simConversion, setSimConversion,
  simulatedMonthlyRevenue,
  simulatedTotalBurn,
  simulatedNetRevenue,
  simulatedTreasuryDuration
}: TreasurySimulatorProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">TACTICAL STRATEGIC MATRIX</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">H. Founder Treasury Simulator</h3>
        </div>
        <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20 p-0.5 px-2 rounded-full uppercase">
          Active Simulator
        </span>
      </div>

      <div className="p-4 bg-white/[0.015] border border-white/5 rounded-2xl space-y-4 text-xs font-mono">
        <div className="space-y-1">
          <span className="text-gray-400 font-bold text-[11px] block">1. Dynamic UBI Dividend allocation (USD / node / cycle)</span>
          <div className="flex gap-4 items-center">
            <input 
              type="range" 
              min="5" 
              max="150" 
              value={simUbi}
              onChange={(e) => setSimUbi(Number(e.target.value))}
              className="flex-1 accent-cyan-400"
            />
            <span className="text-cyan-400 font-bold text-sm w-16 text-right">${simUbi.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-gray-400 font-bold text-[11px] block">2. Ingress campaign monthly lead count</span>
          <div className="flex gap-4 items-center">
            <input 
              type="range" 
              min="500" 
              max="10000" 
              value={simLeads}
              onChange={(e) => setSimLeads(Number(e.target.value))}
              className="flex-1 accent-cyan-400"
            />
            <span className="text-white font-bold text-sm w-16 text-right">{simLeads}</span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-gray-400 font-bold text-[11px] block">3. Funnel pipeline conversion quotient (%)</span>
          <div className="flex gap-4 items-center">
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={simConversion}
              onChange={(e) => setSimConversion(Number(e.target.value))}
              className="flex-1 accent-cyan-400"
            />
            <span className="text-white font-bold text-sm w-16 text-right">{simConversion}%</span>
          </div>
        </div>

        <div className="pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-[11px]">
          <div>PROJECTED INCOME: <strong className="text-emerald-400 block">${simulatedMonthlyRevenue.toLocaleString()} / mo</strong></div>
          <div>OUTFLOW CAP LIMIT: <strong className="text-white block">${simulatedTotalBurn.toLocaleString()} / mo</strong></div>
          <div className="col-span-2 pt-1 border-t border-dashed border-white/5 flex justify-between items-center text-xs">
            <span>TREASURY MARGIN SUSTAINABILITY:</span>
            <strong className={simulatedNetRevenue >= 0 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
              {simulatedTreasuryDuration}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

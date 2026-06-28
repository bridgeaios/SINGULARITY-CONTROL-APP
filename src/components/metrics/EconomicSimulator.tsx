import React from 'react';
import { ShieldAlert } from 'lucide-react';
import CountUp from '../common/CountUp';

interface EconomicSimulatorProps {
  ubiVolume: number;
  setUbiVolume: (val: number) => void;
  marketingBudget: number;
  setMarketingBudget: (val: number) => void;
  ethicalStrictness: number;
  setEthicalStrictness: (val: number) => void;
  predictedLeads: number;
  predictedRevenue: number;
  simulatedBurnRate: number;
  executionRiskScore: number;
}

export default function EconomicSimulator({
  ubiVolume, setUbiVolume, marketingBudget, setMarketingBudget,
  ethicalStrictness, setEthicalStrictness, predictedLeads,
  predictedRevenue, simulatedBurnRate, executionRiskScore
}: EconomicSimulatorProps) {
  return (
    <div className="bg-[#0a0c10] border border-cyan-500/20 rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute -top-10 -left-10 w-48 h-48 bg-cyan-500/10 blur-3xl pointer-events-none rounded-full" />

      <div className="flex items-start justify-between mb-5">
        <div>
          <span className="text-[10px] font-mono text-cyan-400 tracking-wider font-bold block uppercase mb-1">Live Operational Matrix</span>
          <h3 className="text-base font-semibold text-white">Interactive Swarm Economic Risk Simulator (LIVE)</h3>
          <p className="text-xs text-gray-400 mt-1">
            Bridge OS economic parameters are now LIVE. Adjusting these values will autonomously recalibrate treasury burn rates and ethical compliance in real-time.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-5 lg:col-span-2 bg-[#050608]/80 border border-white/5 p-5 rounded-2xl">
          <div>
            <div className="flex justify-between items-center text-xs mb-1 font-mono">
              <span className="text-gray-300 font-medium">UBI Micro-Payout Ceiling (per Agent cycle)</span>
              <span className="text-cyan-400 font-bold">${ubiVolume} USD</span>
            </div>
            <input type="range" min="5" max="100" value={ubiVolume} onChange={(e) => setUbiVolume(parseInt(e.target.value))} className="w-full accent-cyan-500 h-1 bg-white/10 rounded cursor-pointer" />
            <span className="text-[10px] text-gray-500 block mt-1.5 font-mono">Higher values increase social dividend but raise operational burn rates.</span>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs mb-1 font-mono">
              <span className="text-gray-300 font-medium">Attributed Marketing Campaign Spend Limit</span>
              <span className="text-cyan-400 font-bold">${marketingBudget} USD</span>
            </div>
            <input type="range" min="100" max="5000" step="50" value={marketingBudget} onChange={(e) => setMarketingBudget(parseInt(e.target.value))} className="w-full accent-cyan-500 h-1 bg-white/10 rounded cursor-pointer" />
            <span className="text-[10px] text-gray-500 block mt-1.5 font-mono">Allocates capital targets for LinkedIn and Reddit outreach pipelines.</span>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs mb-1 font-mono">
              <span className="text-gray-300 font-medium">Outbound Agent Action Ethical Filter strictness</span>
              <span className="text-cyan-400 font-bold">{ethicalStrictness}%</span>
            </div>
            <input type="range" min="50" max="100" value={ethicalStrictness} onChange={(e) => setEthicalStrictness(parseInt(e.target.value))} className="w-full accent-cyan-500 h-1 bg-white/10 rounded cursor-pointer" />
            <span className="text-[10px] text-gray-500 block mt-1.5 font-mono">Controls acceptable margin of confidence from Twin ethical filters.</span>
          </div>
        </div>

        <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <h4 className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-3 font-bold">Live Outcome Matrix</h4>
          <div className="space-y-3 font-mono text-[11px] flex-1 justify-center flex flex-col">
            <div className="flex justify-between items-center py-1">
              <span className="text-gray-550">Predicted Leads:</span>
              <span className="text-white font-bold"><CountUp value={predictedLeads} suffix=" conversions" /></span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-gray-550">Predicted Revenue:</span>
              <span className="text-green-400 font-bold"><CountUp value={predictedRevenue} isCurrency={true} decimals={0} /></span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-gray-550">Forecasted Burn Rate:</span>
              <span className="text-red-400 font-bold"><CountUp value={simulatedBurnRate} prefix="$" suffix="/mo" /></span>
            </div>
            <div className="pt-3 border-t border-white/5 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-300 font-bold font-sans">Systemic Risk Score:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                  executionRiskScore > 75 ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                  executionRiskScore > 40 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                  'bg-green-500/10 text-green-500 border-green-500/20'
                }`}>
                  <CountUp value={executionRiskScore} suffix="/100" /> {executionRiskScore > 75 ? 'CRITICAL' : executionRiskScore > 40 ? 'ELEVATED' : 'STABLE'}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 p-2.5 bg-cyan-950/20 border border-cyan-500/20 text-[10px] leading-relaxed text-cyan-300 rounded-xl flex flex-col gap-2 font-mono">
            <div className="flex gap-1.5">
              <ShieldAlert className="w-4 h-4 text-cyan-400 flex-shrink-0 animate-bounce mt-0.5" />
              <span>
                {executionRiskScore > 75 ? 
                  "Extreme Risk! Reduce UBI or boost Ethical Strictness limit to prevent decision boundary overflows." : 
                  "Healthy economic metrics parameters. Ready for deployment testing."}
              </span>
            </div>
            {executionRiskScore > 75 && (
              <button
                type="button"
                onClick={() => {
                  setUbiVolume(15);
                  setEthicalStrictness(95);
                }}
                className="w-full bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-black font-sans font-bold py-1.5 px-3 rounded-lg text-center transition-all cursor-pointer mt-1"
                id="auto-fix-risk-boundary-btn"
              >
                Auto-Fix Decision Boundaries
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

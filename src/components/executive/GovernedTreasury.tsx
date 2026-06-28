import React, { useState, useEffect } from "react";
import {
  Landmark,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  ArrowDownRight,
  ArrowUpRight,
  Lock,
} from "lucide-react";
import { fetchJson } from "../../utils/fetchHelper.js";
import { useCapabilities } from "../../utils/useCapabilities";

export default function GovernedTreasury() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { isAvailable, isLocked, isDisabled } = useCapabilities();

  useEffect(() => {
    const loadTreasury = async () => {
      try {
        const res = await fetchJson<any>("/api/treasury/governed-summary");
        if (res) setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadTreasury();
  }, []);

  if (loading) return null;
  if (!data) return null;

  const { ledger, summary } = data;
  const canReconcile = isAvailable("treasury_read"); // or some other capability
  const btnDisabled = !canReconcile || isLocked("withdrawal_execute");

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <Landmark className="w-48 h-48 text-white" />
      </div>

      <div className="flex items-center justify-between relative z-10">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Landmark className="w-4 h-4 text-amber-400" />
            Governed Central Treasury
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">
            Financial state aligned with {summary.governanceStatus} protocols
          </p>
        </div>
        <div className="flex items-center gap-2">
          {ledger.isSealed ? (
            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">
                Ledger Sealed
              </span>
            </div>
          ) : (
            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest font-mono">
                Ledger Open
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        <div className="space-y-4">
          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl space-y-2">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest block">
              Consolidated Balance ({ledger.currency})
            </span>
            <div className="text-4xl font-black text-white tracking-tighter flex items-baseline gap-2">
              <span className="text-gray-600 text-2xl font-bold">
                {ledger.currency}
              </span>
              {ledger.totalBalance.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <div className="h-1 flex-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[92%]"></div>
              </div>
              <span className="text-[9px] text-gray-500 font-bold uppercase">
                Liquidity: 92%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                365-Day Projection
              </span>
              <div className="text-lg font-black text-white font-mono tracking-tighter">
                $
                {summary.globalPotential?.deterministic_projection_365d?.toLocaleString(
                  undefined,
                  { maximumFractionDigits: 0 },
                ) || "0"}
              </div>
              <div className="text-[9px] text-gray-500 font-bold uppercase mt-1">
                Target Reachable:{" "}
                <span
                  className={
                    summary.globalPotential?.is_target_reachable_365d
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }
                >
                  {summary.globalPotential?.is_target_reachable_365d
                    ? "YES"
                    : "NO"}
                </span>
              </div>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest flex items-center gap-1">
                <ArrowDownRight className="w-3 h-3 text-amber-400" />
                Target Gap
              </span>
              <div className="text-lg font-black text-white font-mono tracking-tighter">
                $
                {(
                  summary.globalPotential?.target_usd - ledger.totalBalance
                ).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-5 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl space-y-4">
            <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Governance Summary
            </h4>
            <div className="space-y-3">
              <div className="text-xs text-white/80 leading-relaxed font-medium italic">
                "{summary.narrative}"
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-indigo-500/10">
                <div>
                  <div className="text-[9px] text-indigo-400/60 uppercase font-bold">
                    Health Index
                  </div>
                  <div className="text-lg font-black text-white tracking-tighter">
                    {summary.healthIndex}%
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-indigo-400/60 uppercase font-bold">
                    Reconciled
                  </div>
                  <div className="text-[10px] font-mono text-white/60">
                    {new Date(ledger.lastReconciled).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px]">
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 text-gray-500">
            <TrendingUp className="w-3.5 h-3.5" />
            Trend: UPWARDS
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <ShieldCheck className="w-3.5 h-3.5" />
            Dual-Key Signature: ACTIVE
          </div>
        </div>
        <button
          className={`font-bold uppercase transition ${btnDisabled ? "text-gray-600 cursor-not-allowed" : "text-amber-400 hover:underline"}`}
          disabled={btnDisabled}
        >
          Execute Reconciliation Cycle {btnDisabled && "(Locked)"}
        </button>
      </div>
    </div>
  );
}

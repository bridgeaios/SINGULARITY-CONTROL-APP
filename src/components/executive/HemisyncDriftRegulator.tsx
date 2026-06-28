import React, { useState, useEffect } from "react";
import {
  Activity,
  ShieldAlert,
  CheckCircle,
  RefreshCw,
  Zap,
  Server,
  Shield,
  Brain,
  Landmark,
  Key,
} from "lucide-react";

interface DriftMetrics {
  identityDrift: number;
  cognitiveDrift: number;
  treasuryDrift: number;
  merkleDrift: number;
  status: "STABLE" | "CORRECTING" | "CRITICAL";
}

export default function HemisyncDriftRegulator() {
  const [metrics, setMetrics] = useState<DriftMetrics>({
    identityDrift: 0.02,
    cognitiveDrift: 0.15,
    treasuryDrift: 0.0,
    merkleDrift: 0.0,
    status: "STABLE",
  });

  const [isCorrecting, setIsCorrecting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isCorrecting) {
        setMetrics((prev) => {
          const newIdentity = Math.min(
            prev.identityDrift + Math.random() * 0.05,
            10,
          );
          const newCognitive = Math.min(
            prev.cognitiveDrift + Math.random() * 0.1,
            15,
          );
          const status =
            newIdentity > 5 || newCognitive > 8 ? "CRITICAL" : "STABLE";
          return {
            ...prev,
            identityDrift: newIdentity,
            cognitiveDrift: newCognitive,
            status,
          };
        });
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isCorrecting]);

  const runReconciliation = () => {
    setIsCorrecting(true);
    setMetrics((prev) => ({ ...prev, status: "CORRECTING" }));

    setTimeout(() => {
      setMetrics({
        identityDrift: 0,
        cognitiveDrift: 0,
        treasuryDrift: 0,
        merkleDrift: 0,
        status: "STABLE",
      });
      setIsCorrecting(false);
    }, 2500);
  };

  const getStatusColor = (val: number, threshold: number) => {
    if (val > threshold) return "text-red-400 bg-red-500/10 border-red-500/30";
    if (val > threshold / 2)
      return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
  };

  return (
    <div className="bg-[#0a0c10]/80 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {isCorrecting && (
        <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-4" />
          <h3 className="text-cyan-400 font-bold font-mono tracking-widest uppercase text-sm">
            Autonomous Reconciliation Active
          </h3>
          <p className="text-[10px] text-cyan-500/70 font-mono mt-2 uppercase">
            Stabilizing Hemisync State...
          </p>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-500" />
            Hemisync Drift Regulator
          </h3>
          <p className="text-[10px] text-gray-500 font-mono mt-1">
            Real-time stability engine for the Sovereign Node.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
              metrics.status === "STABLE"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : metrics.status === "CORRECTING"
                  ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                  : "bg-red-500/10 text-red-400 border-red-500/20"
            }`}
          >
            {metrics.status}
          </div>
          <button
            onClick={runReconciliation}
            disabled={isCorrecting}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[10px] font-bold text-white uppercase tracking-wider transition-colors disabled:opacity-50"
          >
            Force Sync
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Key className="w-3 h-3 text-fuchsia-400" /> Identity Drift
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              {metrics.identityDrift.toFixed(3)}
              <span className="text-gray-600 text-sm">%</span>
            </span>
            <span
              className={`text-[9px] px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${getStatusColor(metrics.identityDrift, 5)}`}
            >
              {metrics.identityDrift > 5 ? "Drifting" : "Aligned"}
            </span>
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Brain className="w-3 h-3 text-cyan-400" /> Cognitive Drift
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              {metrics.cognitiveDrift.toFixed(3)}
              <span className="text-gray-600 text-sm">%</span>
            </span>
            <span
              className={`text-[9px] px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${getStatusColor(metrics.cognitiveDrift, 8)}`}
            >
              {metrics.cognitiveDrift > 8 ? "Drifting" : "Aligned"}
            </span>
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Landmark className="w-3 h-3 text-amber-400" /> Treasury Drift
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              {metrics.treasuryDrift.toFixed(3)}
              <span className="text-gray-600 text-sm">%</span>
            </span>
            <span
              className={`text-[9px] px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${getStatusColor(metrics.treasuryDrift, 1)}`}
            >
              Aligned
            </span>
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-emerald-400" /> Merkle State
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              0.000<span className="text-gray-600 text-sm">%</span>
            </span>
            <span
              className={`text-[9px] px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${getStatusColor(metrics.merkleDrift, 0.1)}`}
            >
              Verified
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">
              Reconciliation Loop Active
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">
              Anomaly Suppression Enabled
            </span>
          </div>
        </div>
        <div className="text-[9px] text-gray-600 font-mono uppercase tracking-widest">
          Sovereign Node v3.4.2
        </div>
      </div>
    </div>
  );
}

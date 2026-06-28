import React, { useState, useEffect } from "react";
import { fetchJson } from "../../utils/fetchHelper";
import { Activity, ShieldCheck, Cpu, Network, DollarSign, Database, GitBranch, Target, AlertTriangle } from "lucide-react";

interface ExecutiveData {
  status: string;
  runtime: {
    service: string;
    mode: string;
    uptime: number;
    timestamp: string;
  };
  treasury: {
    balance_usd: number;
    sealed: boolean;
    monthlyRevenue: number;
    monthlyBurn: number;
  };
  funnel: {
    visitors: number;
    leads: number;
    nurtured: number;
    closed: number;
  };
  campaigns: Array<{
    name: string;
    status: string;
    leadsGenerated: number;
    cost: number;
    revenue: number;
  }>;
  twins: Array<{
    name: string;
    fitnessScore: number;
    status: string;
  }>;
  swarm: {
    queueLatency: number;
    workerUtilization: number;
    faultRate: number;
  };
  diagnostics: {
    cpuUsage: number;
    ramUsage: number;
    diskUsage: number;
    activeConnections: number;
  };
}

export default function SingularityExecutivePanel() {
  const [data, setData] = useState<ExecutiveData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const result = await fetchJson<ExecutiveData>("/api/singularity/executive");
        if (mounted && result && result.status === "ok") {
          setData(result);
        }
      } catch (err) {
        console.error("Failed to load singularity executive data", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading && !data) {
    return (
      <div className="p-6 bg-black/40 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
        <Activity className="w-5 h-5 text-emerald-400 animate-spin mr-3" />
        <span className="text-emerald-400 font-mono text-xs">ESTABLISHING SINGULARITY HANDSHAKE...</span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-black/60 border border-emerald-500/50 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.1)]">
      <div className="bg-gradient-to-r from-emerald-900/40 to-transparent p-4 border-b border-emerald-500/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-emerald-500/20 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-emerald-400 font-bold font-mono tracking-widest text-sm uppercase">Singularity Executive</h3>
            <p className="text-emerald-500/60 font-mono text-[10px]">AUTHORITATIVE RUNTIME SNAPSHOT</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono text-emerald-500/70">{data.runtime.service} • {data.runtime.mode.toUpperCase()}</span>
          <div className="px-2 py-1 bg-emerald-500/20 border border-emerald-500/40 rounded flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-[9px] font-mono text-emerald-400">ACTIVE</span>
          </div>
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Treasury Block */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Treasury</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-mono text-white">${data.treasury.balance_usd.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
          <div className="mt-2 flex justify-between items-center text-[10px] font-mono">
            <span className="text-gray-500">SEALED:</span>
            <span className={data.treasury.sealed ? "text-emerald-400" : "text-amber-400"}>
              {data.treasury.sealed ? "TRUE" : "FALSE"}
            </span>
          </div>
        </div>

        {/* Funnel Block */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Lead Funnel</span>
            <Target className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-mono text-white">{data.funnel.closed.toLocaleString()} <span className="text-[10px] text-gray-500">WON</span></div>
          <div className="mt-2 flex justify-between items-center text-[10px] font-mono">
            <span className="text-gray-500">VISITORS:</span>
            <span className="text-white">{data.funnel.visitors.toLocaleString()}</span>
          </div>
        </div>

        {/* Swarm Block */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Swarm Health</span>
            <Network className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-mono text-white">{data.swarm.workerUtilization}% <span className="text-[10px] text-gray-500">UTIL</span></div>
          <div className="mt-2 flex justify-between items-center text-[10px] font-mono">
            <span className="text-gray-500">LATENCY:</span>
            <span className={data.swarm.queueLatency < 50 ? "text-emerald-400" : "text-amber-400"}>
              {data.swarm.queueLatency}ms
            </span>
          </div>
        </div>

        {/* Diagnostics Block */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Diagnostics</span>
            <Cpu className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-mono text-white">{data.diagnostics.cpuUsage}% <span className="text-[10px] text-gray-500">CPU</span></div>
          <div className="mt-2 flex justify-between items-center text-[10px] font-mono">
            <span className="text-gray-500">RAM USAGE:</span>
            <span className="text-white">{data.diagnostics.ramUsage}GB</span>
          </div>
        </div>
      </div>
      
      {/* Detail Rows */}
      <div className="border-t border-white/10 bg-black/40 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-[10px] font-mono text-gray-500 mb-3 tracking-widest uppercase">Active Campaigns</h4>
            <div className="space-y-2">
              {data.campaigns.map((camp, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg">
                  <span className="text-[11px] font-mono text-gray-300">{camp.name}</span>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="text-emerald-400">+${camp.revenue}</span>
                    <span className="text-gray-500">{camp.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-[10px] font-mono text-gray-500 mb-3 tracking-widest uppercase">Digital Twins</h4>
            <div className="space-y-2">
              {data.twins.map((twin, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg">
                  <span className="text-[11px] font-mono text-gray-300">{twin.name}</span>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="text-cyan-400">FIT: {twin.fitnessScore}</span>
                    <span className="text-gray-500">{twin.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

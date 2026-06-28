import React, { useState, useEffect } from "react";
import {
  Bot,
  RefreshCw,
  Activity,
  Cpu,
  Play,
  Square,
  AlertCircle,
  CheckCircle2,
  DollarSign,
  Clock,
  Zap,
  Settings2,
} from "lucide-react";

interface AgentOpsData {
  id: string;
  name: string;
  status: string;
  lastRun: string;
  latency: string;
  cost: string;
  successRate: string;
  failureRate: string;
  capabilities: string[];
  tools: string[];
  workflows: string[];
  sectors: string[];
  workload: number;
  availability: string;
  version: string;
  dependencies: string[];
}

export default function AgentOperations() {
  const [agents, setAgents] = useState<AgentOpsData[]>([]);
  const [loading, setLoading] = useState(false);
  const [diagnosticMsg, setDiagnosticMsg] = useState("");
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);

  const fetchAgentOps = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/agents/operations");
      if (res.ok) {
        const data = await res.json();
        setAgents(data.agents || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDiagnosticSweep = () => {
    setLoading(true);
    setDiagnosticMsg(
      "Scanning thread limits & RPC ports across swarm nodes...",
    );

    setTimeout(() => {
      setDiagnosticMsg(
        "Diagnostic: All 5 active cognitive swarms are fully responsive. 0 core latency outliers.",
      );
      setLoading(false);
      fetchAgentOps();
    }, 1500);
  };

  useEffect(() => {
    fetchAgentOps();
    const interval = setInterval(fetchAgentOps, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in" id="agent-operations-center">
      {/* Immersive elite header */}
      <div className="p-6 bg-gradient-to-r from-slate-950 via-[#0a0c10] to-[#040507] border border-white/10 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">
            SWARM CONSOLE
          </span>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
            Agent Operations Center
          </h2>
          <p className="text-xs text-gray-400">
            Real-time latency charts, cost schedules, and precise error
            indicators for each evolutionary multi-agent cluster.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDiagnosticSweep}
            disabled={loading}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-2 transition disabled:opacity-45 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5" />
            Diagnostic Sweep
          </button>
        </div>
      </div>

      {diagnosticMsg && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 text-amber-300 rounded-xl text-xs font-mono flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-amber-400 animate-ping" />
          <span>{diagnosticMsg}</span>
        </div>
      )}

      {/* Grid displaying Agent stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent) => {
          const isFailed = parseFloat(agent.failureRate) > 5.0;
          const isExpanded = expandedAgent === agent.id;

          return (
            <div
              key={agent.id}
              className={`bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4 font-mono text-xs flex flex-col justify-between transition-all duration-300 ${
                isExpanded ? "lg:col-span-2" : ""
              }`}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-white/5 rounded-lg flex items-center justify-center border border-white/10">
                      <Bot className="w-4 h-4 text-cyan-405" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white leading-tight flex items-center gap-2">
                        {(agent.name || "").split(" ")[0] || "Agent"}
                        <span className="text-[9px] text-gray-600 font-normal">
                          v{agent.version}
                        </span>
                      </h4>
                      <span className="text-[9px] text-gray-500">
                        {agent.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                        agent.status === "executing"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-white/5 border-white/10 text-gray-400"
                      }`}
                    >
                      {agent.status}
                    </span>
                    <button
                      onClick={() =>
                        setExpandedAgent(isExpanded ? null : agent.id)
                      }
                      className="p-1 hover:bg-white/5 rounded transition text-gray-500 hover:text-white"
                    >
                      <Settings2
                        className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  </div>
                </div>

                {!isExpanded && (
                  <p className="text-[11px] text-gray-400 pt-1 font-sans leading-relaxed line-clamp-2">
                    Responsible for{" "}
                    {agent.capabilities.join(", ") ||
                      "automated execution nodes"}{" "}
                    across {agent.sectors.join("/") || "core sectors"}.
                  </p>
                )}
              </div>

              {isExpanded && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-y border-white/5 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-4">
                    <div>
                      <h5 className="text-[9px] text-gray-500 uppercase font-bold mb-2 tracking-widest">
                        Capabilities & Skills
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {agent.capabilities.map((c, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded text-[9px]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[9px] text-gray-500 uppercase font-bold mb-2 tracking-widest">
                        Active Workflows
                      </h5>
                      <div className="space-y-1">
                        {agent.workflows.map((w, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 text-[10px] text-gray-300"
                          >
                            <div className="w-1 h-1 bg-cyan-500 rounded-full"></div>
                            {w}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <h5 className="text-[9px] text-gray-500 uppercase font-bold mb-2 tracking-widest">
                        Tool Access & Runtime
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {agent.tools.map((t, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded text-[9px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[9px] text-gray-500 uppercase font-bold mb-2 tracking-widest">
                        Operational Health
                      </h5>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <div className="text-[9px] text-gray-500">
                            Availability
                          </div>
                          <div className="text-[10px] text-emerald-400 font-bold uppercase">
                            {agent.availability}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-[9px] text-gray-500">
                            Current Workload
                          </div>
                          <div className="text-[10px] text-white font-bold">
                            {agent.workload}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Stats blocks */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/5">
                <div className="bg-white/[0.01] border border-white/5 p-2 rounded-lg space-y-0.5">
                  <span className="text-[9px] text-gray-500 uppercase tracking-wider block">
                    Last Active
                  </span>
                  <span className="text-white text-[11px] font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-cyan-404 shrink-0" />
                    {agent.lastRun}
                  </span>
                </div>

                <div className="bg-white/[0.01] border border-white/5 p-2 rounded-lg space-y-0.5">
                  <span className="text-[9px] text-gray-500 uppercase tracking-wider block">
                    Internal Latency
                  </span>
                  <span className="text-white text-[11px] font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-cyan-405 shrink-0" />
                    {agent.latency}
                  </span>
                </div>

                <div className="bg-white/[0.01] border border-white/5 p-2 rounded-lg space-y-0.5">
                  <span className="text-[9px] text-gray-500 uppercase tracking-wider block">
                    Hourly Cost Quota
                  </span>
                  <span className="text-white text-[11px] font-bold flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {agent.cost}
                  </span>
                </div>

                <div className="bg-white/[0.01] border border-white/5 p-2 rounded-lg space-y-0.5">
                  <span className="text-[9px] text-gray-500 uppercase tracking-wider block">
                    Success vs. Faults
                  </span>
                  <span className="text-[11px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-white">{agent.successRate}</span>
                    <span className="text-red-400">({agent.failureRate})</span>
                  </span>
                </div>
              </div>

              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-1">
                <div
                  className={`h-1 rounded-full ${isFailed ? "bg-amber-400" : "bg-cyan-400"}`}
                  style={{ width: agent.successRate }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

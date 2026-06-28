import React, { useState, useEffect } from "react";
import {
  Activity,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Workflow,
  BrainCircuit,
  Landmark,
  BookOpen,
  Shield,
  RefreshCw,
} from "lucide-react";
import { useCapabilities } from "../../utils/useCapabilities";

interface CopilotService {
  id: string;
  name: string;
  domain: string;
  icon: React.ReactNode;
  status: "STANDBY" | "CANARY" | "ACTIVE" | "FROZEN";
  merkleAnchors: number;
  merkleRoot: string;
  successRate: number;
  latencyMs: number;
  financialAuth: boolean;
}

export default function AgentCivilService() {
  const { isAvailable, isLocked, isDisabled } = useCapabilities();
  const agentDispatchAvailable = isAvailable("agent_dispatch");
  const [services, setServices] = useState<CopilotService[]>([
    {
      id: "cp-ops",
      name: "Operations Copilot",
      domain: "Systemic Health & Drift",
      icon: <Workflow className="w-4 h-4 text-emerald-400" />,
      status: "CANARY",
      merkleAnchors: 142,
      merkleRoot: "cfa31...67e9",
      successRate: 99.8,
      latencyMs: 145,
      financialAuth: false,
    },
    {
      id: "cp-treasury",
      name: "Treasury Copilot",
      domain: "Economic Flow & Burn Cap",
      icon: <Landmark className="w-4 h-4 text-amber-400" />,
      status: "CANARY",
      merkleAnchors: 56,
      merkleRoot: "cfa31...67e9",
      successRate: 100,
      latencyMs: 210,
      financialAuth: true,
    },
    {
      id: "cp-strategy",
      name: "Strategic Copilot",
      domain: "Macro Market Intelligence",
      icon: <BrainCircuit className="w-4 h-4 text-fuchsia-400" />,
      status: "STANDBY",
      merkleAnchors: 0,
      merkleRoot: "--",
      successRate: 0,
      latencyMs: 0,
      financialAuth: false,
    },
    {
      id: "cp-gov",
      name: "Governance Copilot",
      domain: "Codex Enforcement",
      icon: <BookOpen className="w-4 h-4 text-blue-400" />,
      status: "STANDBY",
      merkleAnchors: 0,
      merkleRoot: "--",
      successRate: 0,
      latencyMs: 0,
      financialAuth: false,
    },
    {
      id: "cp-macro",
      name: "Macro Economic Copilot",
      domain: "Global Capital Flow",
      icon: <Activity className="w-4 h-4 text-cyan-400" />,
      status: "STANDBY",
      merkleAnchors: 0,
      merkleRoot: "--",
      successRate: 0,
      latencyMs: 0,
      financialAuth: false,
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setServices((prev) =>
        prev.map((s) => {
          if (s.status === "CANARY" || s.status === "ACTIVE") {
            return {
              ...s,
              merkleAnchors: s.merkleAnchors + Math.floor(Math.random() * 3),
              latencyMs: Math.max(100, s.latencyMs + (Math.random() * 20 - 10)),
              successRate:
                s.status === "CANARY"
                  ? Math.min(100, s.successRate + 0.01)
                  : s.successRate,
            };
          }
          return s;
        }),
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "CANARY":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "ACTIVE":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "STANDBY":
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
      case "FROZEN":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  return (
    <div className="bg-[#0a0c10]/80 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-fuchsia-500" />
            Agent Copilot Civil Service
          </h3>
          <p className="text-[10px] text-gray-500 font-mono mt-1">
            Autonomous, accountable execution fleet under Merkle oversight.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded text-[10px] font-bold text-fuchsia-400 uppercase tracking-widest">
            <Shield className="w-3 h-3" /> Aurora Oversight
          </div>
          <button className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded text-[10px] font-bold text-red-400 uppercase tracking-widest transition-colors flex items-center gap-2">
            <AlertTriangle className="w-3 h-3" /> Global Freeze
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group hover:border-white/10 transition-colors"
          >
            {/* Identity Column */}
            <div className="flex items-center gap-4 min-w-[240px]">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center border shadow-inner ${
                  service.status === "CANARY"
                    ? "bg-amber-500/10 border-amber-500/20"
                    : service.status === "ACTIVE"
                      ? "bg-emerald-500/10 border-emerald-500/20"
                      : "bg-gray-500/10 border-gray-500/20"
                }`}
              >
                {service.icon}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                  {service.name}
                  {service.financialAuth && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  )}
                </h4>
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider mt-0.5">
                  {service.domain}
                </p>
              </div>
            </div>

            {/* Metrics Column */}
            <div className="flex-1 grid grid-cols-4 gap-4">
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-wider mb-1">
                  Status
                </span>
                <div
                  className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border w-fit ${getStatusStyle(service.status)}`}
                >
                  {service.status === "CANARY" && (
                    <RefreshCw className="w-2 h-2 mr-1 animate-spin" />
                  )}
                  {service.status}
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-wider mb-1">
                  Merkle Anchors
                </span>
                <span className="text-xs font-mono text-white font-bold">
                  {service.merkleAnchors > 0
                    ? service.merkleAnchors.toLocaleString()
                    : "--"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-wider mb-1">
                  Merkle Root
                </span>
                <span className="text-xs font-mono text-fuchsia-400 font-bold">
                  {service.merkleRoot}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-wider mb-1">
                  Latency / Success
                </span>
                <span className="text-xs font-mono text-white flex items-center gap-1.5">
                  <span
                    className={
                      service.latencyMs > 200
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }
                  >
                    {service.latencyMs > 0
                      ? `${service.latencyMs.toFixed(0)}ms`
                      : "--"}
                  </span>
                  <span className="text-gray-600">/</span>
                  <span
                    className={
                      service.successRate === 100
                        ? "text-emerald-400"
                        : service.successRate > 99
                          ? "text-white"
                          : "text-amber-400"
                    }
                  >
                    {service.successRate > 0
                      ? `${service.successRate.toFixed(1)}%`
                      : "--"}
                  </span>
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 justify-end min-w-[120px]">
              {service.status === "STANDBY" && (
                <button
                  className={`px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest transition-colors ${!agentDispatchAvailable ? "bg-gray-500/10 text-gray-500 border border-gray-500/20 cursor-not-allowed" : "bg-white/5 hover:bg-white/10 border border-white/10 text-white"}`}
                  disabled={!agentDispatchAvailable}
                >
                  Deploy Canary
                </button>
              )}
              {service.status === "CANARY" && (
                <button
                  className={`px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest transition-colors ${!agentDispatchAvailable ? "bg-gray-500/10 text-gray-500 border border-gray-500/20 cursor-not-allowed" : "bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400"}`}
                  disabled={!agentDispatchAvailable}
                >
                  Promote Active
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/5 rounded-lg p-3">
          <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-1">
            Financial Preflight Rejections
          </div>
          <div className="text-lg font-mono text-white">0</div>
        </div>
        <div className="bg-white/5 border border-white/5 rounded-lg p-3">
          <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-1">
            Identity Binding Enforced
          </div>
          <div className="text-lg font-mono text-emerald-400 flex items-center gap-2">
            100% <CheckCircle2 className="w-3 h-3" />
          </div>
        </div>
        <div className="bg-white/5 border border-white/5 rounded-lg p-3">
          <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-1">
            Mean Time to Reconcile
          </div>
          <div className="text-lg font-mono text-white flex items-center gap-2">
            1.4s <Activity className="w-3 h-3 text-cyan-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

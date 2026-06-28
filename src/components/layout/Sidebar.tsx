import React from "react";
import {
  LayoutDashboard,
  Terminal,
  Cpu,
  BrainCircuit,
  ShieldCheck,
  RefreshCw,
  Lock,
  Coins,
  Map,
  History,
  Zap,
  FileSearch,
  Users,
  Github,
  Search,
  Code,
  LineChart,
  Command,
  Activity,
} from "lucide-react";
import { motion } from "motion/react";

import { RuntimeSummary } from "../../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  user: any;
  runtimeSummary: RuntimeSummary | null;
}

const navGroups = [
  {
    label: "Intelligence",
    items: [
      { id: "overview", label: "Executive Dashboard", icon: LineChart },
      { id: "health", label: "Sovereign Health", icon: Activity },
      { id: "ai-studio", label: "Singularity AI", icon: BrainCircuit },
      { id: "copilots", label: "Agent Copilots", icon: Zap },
      { id: "executive", label: "Strategy View", icon: Command },
    ],
  },
  {
    label: "Operations",
    items: [
      { id: "control", label: "Service Control", icon: Terminal },
      { id: "omni", label: "Omni Operations", icon: Activity },
      { id: "hemisync", label: "Hemisync Drift", icon: RefreshCw },
      { id: "skills", label: "Skill Registry", icon: Cpu },
      { id: "agents", label: "Agent Runtime", icon: Users },
      { id: "ssh", label: "Terminal SSH", icon: Code },
    ],
  },
  {
    label: "Governance",
    items: [
      { id: "identity-surface", label: "Sovereign Identity", icon: Users },
      { id: "evidence", label: "Evidence Explorer", icon: FileSearch },
      { id: "audits", label: "Sovereign Ledger", icon: History },
      { id: "integrity-audit", label: "Integrity Audit", icon: ShieldCheck },
      { id: "governance", label: "Identity & Access", icon: Lock },
      { id: "github", label: "Source Sync", icon: Github },
    ],
  },
  {
    label: "Finance",
    items: [
      { id: "treasury", label: "Treasury Core", icon: Coins },
      { id: "economy", label: "Digital Economy", icon: Map },
      { id: "search", label: "Universal Search", icon: Search },
    ],
  },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  runtimeSummary,
}: SidebarProps) {
  return (
    <div className="w-64 h-full bg-[#030406] border-r border-white/5 flex flex-col hidden md:flex shrink-0">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight uppercase">
              BridgeAI OS
            </h1>
            <p className="text-[10px] text-cyan-400/70 font-mono tracking-widest uppercase">
              v3.4.2-Codex
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-2">
            <h3 className="px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-all group relative cursor-pointer ${
                      isActive
                        ? "bg-cyan-500/10 text-cyan-400"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active-indicator"
                        className="absolute left-0 w-1 h-6 bg-cyan-500 rounded-r-full"
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 transition-colors ${isActive ? "text-cyan-400" : "text-gray-500 group-hover:text-gray-300"}`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-white/5 space-y-4">
        <div className="px-4 py-3 bg-gradient-to-br from-gray-900/50 to-black/50 border border-white/5 rounded-2xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-900/40 to-blue-900/40 border border-cyan-500/20 flex items-center justify-center text-[10px] font-bold text-cyan-400">
            {user?.name?.substring(0, 2).toUpperCase() || "RY"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate">
              {user?.name || "Ryan Cowan"}
            </p>
            <p className="text-[10px] text-gray-500 truncate">
              {user?.role || "Owner"}
            </p>
          </div>
        </div>

        {runtimeSummary && (
          <div className="px-4 py-2 flex flex-col gap-1.5 border-t border-white/5 pt-4">
            <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-widest text-gray-600">
              <span>Sovereign Node</span>
              <span className="text-emerald-500">Online</span>
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-emerald-400">
              <span className="text-gray-500">memory</span>
              <span className="uppercase">memory</span>
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono">
              <span className="text-gray-500">memory</span>
              <span className="text-emerald-400 uppercase">active</span>
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono">
              <span className="text-gray-500">Mode</span>
              <span className="text-indigo-400 uppercase">live</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

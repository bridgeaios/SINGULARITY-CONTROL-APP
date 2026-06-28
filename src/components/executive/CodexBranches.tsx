import React from "react";
import { BookOpen, Scale, Landmark, Brain, Shield } from "lucide-react";

export default function CodexBranches() {
  const branches = [
    {
      id: "codex",
      name: "Operational Codex",
      role: "Constitution",
      icon: <BookOpen className="w-5 h-5 text-emerald-400" />,
      status: "ENFORCED",
      color: "emerald",
    },
    {
      id: "market",
      name: "Cognitive Market",
      role: "Intelligence Law",
      icon: <Brain className="w-5 h-5 text-fuchsia-400" />,
      status: "REGULATED",
      color: "fuchsia",
    },
    {
      id: "merkle",
      name: "Judicial Doctrine",
      role: "Supreme Court",
      icon: <Scale className="w-5 h-5 text-blue-400" />,
      status: "VERIFYING",
      color: "blue",
    },
    {
      id: "treaty",
      name: "Economic Flow Treaty",
      role: "Treasury Law",
      icon: <Landmark className="w-5 h-5 text-amber-400" />,
      status: "BALANCED",
      color: "amber",
    },
    {
      id: "decree",
      name: "Aurora Governance",
      role: "Executive Branch",
      icon: <Shield className="w-5 h-5 text-cyan-400" />,
      status: "GOVERNING",
      color: "cyan",
    },
  ];

  return (
    <div className="bg-[#0a0c10]/80 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
            <Shield className="w-4 h-4 text-fuchsia-500" />
            Sovereign Governmental Branches
          </h3>
          <p className="text-[10px] text-gray-500 font-mono mt-1">
            Live enforcement status of the Five Pillars.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {branches.map((branch) => (
          <div
            key={branch.id}
            className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center text-center relative group hover:border-white/20 transition-colors"
          >
            <div
              className={`w-10 h-10 rounded-full bg-${branch.color}-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
            >
              {branch.icon}
            </div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider mb-1">
              {branch.name}
            </span>
            <span className="text-[9px] text-gray-500 font-mono uppercase">
              {branch.role}
            </span>
            <div
              className={`mt-4 text-[9px] font-black tracking-widest text-${branch.color}-400 px-2 py-1 bg-${branch.color}-500/10 border border-${branch.color}-500/20 rounded uppercase animate-pulse`}
            >
              {branch.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

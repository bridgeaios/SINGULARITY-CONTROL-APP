import React from 'react';
import { Agent } from '../../types';

interface AgentControlCenterProps {
  agents: Agent[];
}

export default function AgentControlCenter({ agents }: AgentControlCenterProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">ASTRONOMICAL WORKSPACES</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">D. Multi-Agent Control Center</h3>
        </div>
        <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20 p-0.5 px-2 rounded-full uppercase">
          100% Active
        </span>
      </div>

      <div className="space-y-3 font-mono text-xs">
        {agents.map((agent) => (
          <div key={agent.id} className="p-3 bg-white/[0.01] border border-white/5 hover:border-cyan-500/15 rounded-xl space-y-2 transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="font-semibold text-white">{agent.name}</span>
              </div>
              <span className="text-cyan-400 text-[10px] uppercase font-bold">Utilization: {agent.utilization}%</span>
            </div>

            <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
              <strong>Current execution directive:</strong> {agent.currentTask}
            </p>

            <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-450 border-t border-white/[0.03] pt-2">
              <div>HOURLY COST: <strong className="text-white font-bold">${agent.hourlyCost.toFixed(2)} / hr</strong></div>
              <div>FAULT FACTOR: <strong className="text-emerald-400 font-bold">{agent.faultRate}%</strong></div>
              <div>BOUND SKILLS: <strong className="text-cyan-400 font-bold uppercase">{agent.skills.join(", ")}</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

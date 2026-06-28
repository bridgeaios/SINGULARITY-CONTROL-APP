import React from 'react';

interface Workflow {
  name: string;
  status: string;
  frequency: string;
  checksCompleted: number;
  lastRun: string;
}

interface WorkflowGovernanceProps {
  workflows: Workflow[];
}

export default function WorkflowGovernance({ workflows }: WorkflowGovernanceProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">TELEMETRY CHECKLIST</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">G. Autonomous Workflow Governance</h3>
        </div>
        <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20 p-0.5 px-2 rounded-full uppercase">
          Audited OK
        </span>
      </div>

      <div className="space-y-2.5 font-mono text-xs">
        {workflows.map((flow, idx) => (
          <div key={idx} className="flex justify-between items-center p-3 bg-white/[0.01] border border-white/5 rounded-xl">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-white font-bold">{flow.name}</span>
                <span className="text-[9px] text-gray-500 bg-white/5 px-2 rounded uppercase">{flow.frequency}</span>
              </div>
              <span className="text-[10px] text-gray-500 block">Checks processed: {(flow.checksCompleted ?? 0).toLocaleString()}</span>
            </div>
            <div className="text-right">
              <span className="text-emerald-400 font-bold uppercase text-[10px] block">● {flow.status}</span>
              <span className="text-[9px] text-gray-500 block">Last: {new Date(flow.lastRun).toLocaleTimeString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

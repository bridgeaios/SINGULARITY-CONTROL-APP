import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, GitMerge } from 'lucide-react';
import { fetchJson } from '../../utils/fetchHelper.js';

interface OrchestrationData {
  identity: string;
  status: string;
  version: string;
  nodes: any[];
  agents: any[];
  workflows: any;
  systemHealth: any;
}

export default function AuroraOrchestrationGraph() {
  const [data, setData] = useState<OrchestrationData | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const result = await fetchJson<{ success: boolean, orchestrationMap: OrchestrationData }>('/api/aurora/orchestration-map');
      if (result?.success) {
        setData(result.orchestrationMap);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return <div className="p-5 bg-[#0a0c10]/60 border border-white/10 rounded-2xl text-center text-xs text-gray-500 font-mono">Initializing Aurora Governor...</div>;

  return (
    <div className="bg-[#0a0c10]/60 border border-white/10 rounded-2xl p-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <Activity className="w-5 h-5 text-cyan-500" />
          <h2 className="text-white font-bold uppercase tracking-widest text-xs">Aurora Orchestration Graph</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-mono">{data.identity} | {data.version}</span>
          <span className="px-2 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-md text-[9px] font-black uppercase tracking-widest">{data.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Prime Agents ({data.agents.length})</h3>
          <div className="space-y-2">
            {data.agents.slice(0, 4).map((agent, i) => (
              <div key={i} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-white font-bold">{agent.name}</p>
                  <p className="text-[9px] text-gray-500">{agent.capabilities[0]}</p>
                </div>
                <div className="text-right">
                  <p className={`text-[9px] font-bold uppercase ${agent.status === 'executing' ? 'text-emerald-400' : 'text-amber-400'}`}>{agent.status}</p>
                  <p className="text-[8px] text-gray-500">Queue: {agent.executionQueueSize}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Singularity Nodes ({data.nodes.length})</h3>
          <div className="space-y-2">
            {data.nodes.slice(0, 4).map((node, i) => (
              <div key={i} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-white font-bold">{node.name}</p>
                  <p className="text-[9px] text-gray-500">Port: {node.port}</p>
                </div>
                <div className="text-right">
                  <p className={`text-[9px] font-bold uppercase ${node.health === 'HEALTHY' ? 'text-emerald-400' : 'text-red-400'}`}>{node.health}</p>
                  <p className="text-[8px] text-gray-500">Status: {node.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
           <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">System Health</h3>
           <div className="grid grid-cols-2 gap-2">
             <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
               <p className="text-[9px] text-gray-500 uppercase font-mono">CPU Usage</p>
               <p className="text-sm text-white font-bold">{data.systemHealth.cpuUsage}%</p>
             </div>
             <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
               <p className="text-[9px] text-gray-500 uppercase font-mono">RAM Usage</p>
               <p className="text-sm text-white font-bold">{data.systemHealth.ramUsage} GB</p>
             </div>
             <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl col-span-2">
               <div className="flex justify-between items-center">
                 <div>
                   <p className="text-[9px] text-gray-500 uppercase font-mono">Merkle Root</p>
                   <p className="text-sm text-emerald-400 font-bold">{data.systemHealth.merkleRootVerified ? 'VERIFIED' : 'UNVERIFIED'}</p>
                 </div>
                 <ShieldCheck className="w-5 h-5 text-emerald-500/50" />
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}

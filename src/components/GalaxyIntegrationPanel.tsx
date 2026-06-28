import React from 'react';
import { Activity, Radio, Cpu, Network } from 'lucide-react';
import { motion } from 'motion/react';

export default function GalaxyIntegrationPanel() {
  return (
    <div className="bg-[#050608] border border-cyan-500/20 rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-32 bg-cyan-500/5 blur-3xl rounded-full" />
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <Radio className="w-6 h-6 text-cyan-400 animate-pulse" />
          <h2 className="text-xl font-bold text-white uppercase tracking-widest">Galaxy Master Grid</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Link Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        <div className="bg-black/40 border border-white/5 rounded-xl p-5">
          <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-4">Hemisync Heartbeat</div>
          <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
            <span className="text-xs text-gray-300">Endpoint</span>
            <span className="text-xs font-mono text-cyan-400">https://go.ai-os.co.za/galaxy/</span>
          </div>
          <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
            <span className="text-xs text-gray-300">Protocol</span>
            <span className="text-xs font-mono text-white">SSE (Server-Sent Events)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-300">Latency</span>
            <span className="text-xs font-mono text-emerald-400">12ms</span>
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-xl p-5">
          <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-4">Knowledge Agents</div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-white">core.platform-intelligence</span>
                  <span className="text-[10px] text-emerald-400">PASS</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-full"></div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 text-amber-400" />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-white">agent.prime</span>
                  <span className="text-[10px] text-amber-400">PARTIAL</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 w-[70%]"></div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Network className="w-4 h-4 text-emerald-400" />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-white">domain.command</span>
                  <span className="text-[10px] text-emerald-400">PASS</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-xl p-5">
          <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-4">Nervous System Events</div>
          <div className="space-y-3 font-mono text-[10px]">
            <div className="flex items-start gap-2">
              <span className="text-cyan-400 mt-0.5">►</span>
              <div className="text-gray-300 flex-1">
                API_REQUEST / beam
                <div className="text-gray-500 mt-0.5">GET /api/governance/flags -{'>'} 200 in 1ms</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-emerald-400 mt-0.5">►</span>
              <div className="text-gray-300 flex-1">
                HEALTH_CHECK / recovery-green
                <div className="text-gray-500 mt-0.5">GET /api/health -{'>'} 200 in 2ms</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-emerald-400 mt-0.5">►</span>
              <div className="text-gray-300 flex-1">
                HEARTBEAT / sync
                <div className="text-gray-500 mt-0.5">Green heartbeat from galaxy nervous system</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

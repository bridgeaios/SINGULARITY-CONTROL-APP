import React from 'react';

interface StudioTelemetryProps {
  telemetry: {
    availability: number;
    tokenConsumptionDaily: number;
    executionSuccessRate: number;
    failureRate: number;
    modelUtilization: {
      gemini: number;
      ollama: number;
      local: number;
    };
    fallbackActivations: number;
  };
}

export default function StudioTelemetry({ telemetry }: StudioTelemetryProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 lg:col-span-3 space-y-5">
      <div className="flex items-center justify-between border-b border-white/5 pb-2.5 select-none text-xs">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">LATENCY & CAP LOGS</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">Core AI Studio Telemetry Engine</h3>
        </div>
        
        <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500">
          <div>AVAILABILITY: <strong className="text-emerald-400 font-bold">{telemetry.availability}%</strong></div>
          <div>DAILY TOKENS: <strong className="text-cyan-400 font-bold">{(telemetry.tokenConsumptionDaily ?? 0).toLocaleString()}</strong></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
        <div className="space-y-2 p-4 bg-white/[0.02] border border-white/5 rounded-xl">
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider font-bold">Execution Safety Success</span>
          <div className="text-2xl font-black text-emerald-400">{telemetry.executionSuccessRate}%</div>
          <p className="text-[10px] text-gray-400 leading-normal font-sans">Total fails: {telemetry.failureRate}% across all outbound agent operations filters.</p>
        </div>

        <div className="space-y-3 p-4 bg-white/[0.02] border border-white/5 rounded-xl">
          <span className="text-gray-500 block text-[9px] uppercase tracking-wider font-bold">Model Utilization Weights</span>
          <div className="space-y-2 text-[10px]">
            <div>
              <div className="flex justify-between mb-0.5">
                <span className="text-cyan-400">Gemini (2.5 & 3.5)</span>
                <span>{telemetry.modelUtilization.gemini}%</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full"><div className="bg-cyan-400 h-1 rounded-full" style={{ width: `${telemetry.modelUtilization.gemini}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between mb-0.5">
                <span className="text-purple-400">Ollama (Llama3)</span>
                <span>{telemetry.modelUtilization.ollama}%</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full"><div className="bg-purple-400 h-1 rounded-full" style={{ width: `${telemetry.modelUtilization.ollama}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between mb-0.5">
                <span className="text-emerald-400">Local CPU Models</span>
                <span>{telemetry.modelUtilization.local}%</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full"><div className="bg-emerald-400 h-1 rounded-full" style={{ width: `${telemetry.modelUtilization.local}%` }}></div></div>
            </div>
          </div>
        </div>

        <div className="space-y-2 p-4 bg-white/[0.02] border border-white/5 rounded-xl flex flex-col justify-between">
          <div>
            <span className="text-gray-500 block text-[9px] uppercase tracking-wider font-bold">Routing Gating Fallbacks</span>
            <div className="text-2xl font-black text-amber-400">{telemetry.fallbackActivations} Triggers</div>
          </div>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            Automatic failover: ONLINE
          </span>
        </div>
      </div>
    </div>
  );
}

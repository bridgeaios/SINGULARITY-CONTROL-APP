import React from 'react';

interface Provider {
  name: string;
  status: string;
  model: string;
  latency: number;
  auth: boolean;
  quota: string;
  timeout: string;
  fallback: string;
  cost: string;
}

interface ProviderMatrixProps {
  providers: Record<string, Provider>;
}

export default function ProviderMatrix({ providers }: ProviderMatrixProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">ACTIONS & VERIFICATION</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">A. AI Provider Matrix Verification</h3>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/20 p-0.5 px-2 rounded-full uppercase">
          Secure
        </span>
      </div>

      <div className="space-y-3 font-mono text-xs">
        {Object.entries(providers).map(([key, provider]) => (
          <div key={key} className="p-3 bg-white/[0.01] border border-white/5 hover:border-cyan-500/15 rounded-xl space-y-2.5 transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white">{provider.name}</span>
                <span className="text-[9px] text-gray-500 bg-white/5 px-2 py-0.5 rounded uppercase font-bold">{provider.model}</span>
              </div>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                provider.status === 'connected' 
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}>
                ● {provider.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-400 pt-1.5 border-t border-white/[0.03]">
              <div>LATENCY: <strong className="text-white font-bold">{provider.latency} ms</strong></div>
              <div>AUTHENTICATION: <strong className={provider.auth ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>{provider.auth ? "VERIFIED" : "FALLBACK"}</strong></div>
              <div>LIMIT: <strong className="text-white font-bold">{provider.quota}</strong></div>
              <div>TIMEOUT: <strong className="text-white font-bold">{provider.timeout}</strong></div>
              <div>FAILOVER: <strong className="text-cyan-400 font-bold">{provider.fallback}</strong></div>
              <div>UNIT COST: <strong className="text-white font-bold">{provider.cost}</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

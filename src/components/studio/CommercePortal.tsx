import React from 'react';

export default function CommercePortal() {
  return (
    <div className="bg-[#0d1117] border border-cyan-500/20 rounded-lg p-6 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Front-End Commerce Portal (Leadgen Ingress)</h3>
          <p className="text-xs text-gray-400 mt-1">Live B2C Ingress node actively capturing external leads.</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span className="text-xs text-emerald-500 font-bold tracking-wider uppercase">Ingress Open</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="bg-black/40 border border-gray-800 rounded p-4">
          <span className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Active Funnel Sources</span>
          <span className="text-2xl font-bold text-white">4</span>
          <p className="text-xs text-emerald-400 mt-2">Organic, Partner, Affiliate, API</p>
        </div>
        <div className="bg-black/40 border border-gray-800 rounded p-4">
          <span className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Live Ingress Rate</span>
          <span className="text-2xl font-bold text-white">12.4</span>
          <span className="text-sm text-gray-400 ml-1">leads/hr</span>
          <p className="text-xs text-gray-400 mt-2">Tracking on target for 2,000/mo</p>
        </div>
        <div className="bg-black/40 border border-gray-800 rounded p-4">
          <span className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Conversion Quotient</span>
          <span className="text-2xl font-bold text-cyan-400">12.5%</span>
          <p className="text-xs text-gray-400 mt-2">Deterministic Target Met</p>
        </div>
      </div>
    </div>
  );
}

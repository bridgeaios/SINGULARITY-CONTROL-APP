import React from 'react';

export default function AppFooter() {
  return (
    <footer className="h-10 border-t border-white/10 bg-[#050608] flex items-center justify-between px-6 md:px-12 shrink-0 font-mono text-[10px] text-gray-650">
      <div className="flex items-center gap-4 text-gray-500">
        <span className="text-cyan-400 font-bold uppercase tracking-wider">STATUS: OPERATIONAL</span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline">DB: Postgres v15.4</span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline">LOGS: Ingesting...</span>
      </div>
      <div className="flex items-center gap-4 text-gray-500">
        <span className="hidden md:inline">HASH: <span className="text-gray-400">4f92c10b</span></span>
        <div className="flex items-center gap-2">
          <span className="text-gray-600 uppercase tracking-tighter">Environment:</span>
          <span className="bg-emerald-500/10 text-emerald-400 px-2 rounded-sm border border-emerald-500/25 text-[9px] font-bold">PRODUCTION</span>
        </div>
        <span className="text-emerald-400 font-bold ml-2">100%</span>
      </div>
    </footer>
  );
}

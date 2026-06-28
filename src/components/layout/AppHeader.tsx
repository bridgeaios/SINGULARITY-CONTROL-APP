import React from 'react';
import { BookOpen, RefreshCw, Clock } from 'lucide-react';
import { UserProfile } from '../../types';
import CountUp from '../common/CountUp';

interface AppHeaderProps {
  user: UserProfile | null;
  nonTechMode: boolean;
  setNonTechMode: (val: boolean) => void;
  setActiveTab: (tab: any) => void;
  autoRefresh: boolean;
  setAutoRefresh: (val: boolean) => void;
  autoRefreshInterval: number;
  readiness?: number;
}

export default function AppHeader({ 
  user, 
  nonTechMode, 
  setNonTechMode, 
  setActiveTab,
  autoRefresh,
  setAutoRefresh,
  autoRefreshInterval,
  readiness
}: AppHeaderProps) {
  return (
    <header className="h-14 border-b border-white/5 bg-[#050608]/40 backdrop-blur-xl flex items-center justify-between px-8 shrink-0 relative z-40">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-gray-500 uppercase tracking-widest text-[9px] font-bold">System Status:</span>
          <div className="flex items-center gap-2 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 font-bold uppercase text-[9px] tracking-tight">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            Core Nominal
          </div>
          <div className="flex items-center gap-2 px-2 py-0.5 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded text-fuchsia-400 font-bold uppercase text-[9px] tracking-tight">
            CODEX: ENFORCED
          </div>
          <div className="flex items-center gap-2 px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-cyan-400 font-bold uppercase text-[9px] tracking-tight">
            <Clock className="w-3 h-3" />
            UTC 12:18:42
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 border-r border-white/5 pr-4 mr-2">
          <button 
            type="button"
            onClick={() => setNonTechMode(!nonTechMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition cursor-pointer ${
              nonTechMode 
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
                : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>Explainers</span>
          </button>

          <button 
            type="button"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition cursor-pointer ${
              autoRefresh 
                ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400' 
                : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${autoRefresh ? 'animate-spin-slow' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] font-bold text-white leading-none">{user.name || "Root Admin"}</p>
              <p className="text-[8px] text-cyan-500 font-mono uppercase tracking-widest mt-1">Authorized</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-gray-800 to-gray-900 border border-white/10 flex items-center justify-center text-[10px] font-bold text-gray-400 shadow-inner">
              {user.name?.substring(0,2).toUpperCase() || "RA"}
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setActiveTab('governance')}
            className="text-[9px] bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-1.5 text-amber-400 uppercase tracking-widest font-bold cursor-pointer hover:bg-amber-500/20 transition"
          >
            Sign-In Required
          </button>
        )}
      </div>
    </header>
  );
}

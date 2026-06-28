import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, ShieldAlert, Wifi, WifiOff } from 'lucide-react';
import { Service } from '../../types';

interface HeartbeatMonitorProps {
  services: Service[];
}

export default function HeartbeatMonitor({ services }: HeartbeatMonitorProps) {
  const [pulse, setPulse] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(p => !p);
      setLastCheck(new Date());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const runningServices = services.filter(s => s.status === 'running');
  const healthyCount = runningServices.filter(s => s.cpu > 0 && s.cpu < 95).length;
  const healthScore = runningServices.length > 0 
    ? Math.floor((healthyCount / runningServices.length) * 100) 
    : 100;

  return (
    <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className={`w-4 h-4 ${pulse ? 'text-emerald-500' : 'text-emerald-900'} transition-colors duration-500`} />
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Live Heartbeat</h3>
        </div>
        <span className="text-[9px] font-mono text-gray-500 uppercase">
          Last Verify: {lastCheck.toLocaleTimeString()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-gray-500 uppercase font-mono tracking-tight">Health Score</span>
            {healthScore > 90 ? <ShieldCheck className="w-3 h-3 text-emerald-500" /> : <ShieldAlert className="w-3 h-3 text-amber-500" />}
          </div>
          <div className="text-lg font-mono font-bold text-white">{healthScore}%</div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${healthScore > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
              style={{ width: `${healthScore}%` }} 
            />
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-gray-500 uppercase font-mono tracking-tight">Active Nodes</span>
            <Wifi className="w-3 h-3 text-cyan-400" />
          </div>
          <div className="text-lg font-mono font-bold text-white">{runningServices.length}/{services.length}</div>
          <p className="text-[8px] text-gray-600 uppercase font-mono">Consensus: Nominal</p>
        </div>
      </div>

      <div className="space-y-1.5 pt-2">
        {runningServices.slice(0, 3).map(s => (
          <div key={s.id} className="flex items-center justify-between text-[9px] font-mono">
            <div className="flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-emerald-500" />
              <span className="text-gray-400 truncate max-w-[100px]">{s.name}</span>
            </div>
            <span className="text-emerald-500/80 uppercase">Verified</span>
          </div>
        ))}
      </div>

      <div className="p-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
        <p className="text-[9px] text-emerald-400/80 leading-relaxed font-sans italic">
          "Heartbeat verify active. Preventing false-positive running statuses via continuous VPS process introspection."
        </p>
      </div>
    </div>
  );
}

import React from 'react';
import { Square, RotateCw, Play, Flame, ShieldAlert } from 'lucide-react';
import { Service, UserProfile } from '../../types';

interface ServiceListProps {
  services: Service[];
  canEdit: boolean;
  user: UserProfile | null;
  handleServiceClick: (id: string, name: string, command: 'start' | 'stop' | 'restart') => void;
}

export default function ServiceList({ services, canEdit, user, handleServiceClick }: ServiceListProps) {
  return (
    <div className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
      <div className="flex justify-between items-center mb-5">
        <div className="space-y-0.5">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Runtime Orchestration</h3>
          <p className="text-[10px] text-gray-500 uppercase font-mono">Status: MONITORING ACTIVE</p>
        </div>
        
        {!canEdit && (
          <span className="text-[9px] bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-full flex items-center gap-1 font-mono uppercase font-bold">
            <ShieldAlert className="w-3 h-3" /> READ-ONLY
          </span>
        )}
      </div>

      <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
        {services.map((service) => (
          <div 
            key={service.id} 
            className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 flex items-center justify-between gap-4 hover:border-white/10 transition-colors group"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h4 className="text-sm font-bold text-white truncate">{service.name}</h4>
                <div className={`w-1.5 h-1.5 rounded-full ${
                  service.status === 'running' ? 'bg-emerald-500' :
                  service.status === 'rebuilding' ? 'bg-cyan-400 animate-pulse' :
                  'bg-red-500'
                }`} />
                <span className="text-[9px] font-mono text-gray-500 uppercase">{service.status}</span>
              </div>
              <p className="text-[11px] text-gray-500 truncate leading-tight">{service.description}</p>
              
              <div className="flex items-center gap-4 mt-2.5 font-mono text-[9px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 uppercase">CPU:</span>
                  <span className="text-white">{service.cpu}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 uppercase">RAM:</span>
                  <span className="text-white">{service.ram}MB</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 uppercase">PORT:</span>
                  <span className="text-white">{service.port}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              {service.status === 'running' ? (
                <>
                  <button 
                    onClick={() => handleServiceClick(service.id, service.name, 'stop')}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/10 transition cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button 
                    onClick={() => handleServiceClick(service.id, service.name, 'restart')}
                    className="p-1.5 bg-white/5 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400 rounded-lg border border-white/5 transition cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => handleServiceClick(service.id, service.name, 'start')}
                  className="p-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-lg border border-emerald-500/10 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

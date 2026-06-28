import React from 'react';
import { DollarSign, AlertCircle, CheckCircle2, XCircle, Settings, ArrowUpRight } from 'lucide-react';

interface RevenueItem {
  name: string;
  status: string;
  health: number;
  lastRevenue: number;
  type: string;
}

interface RevenueInventoryProps {
  inventory: RevenueItem[];
}

export default function RevenueInventory({ inventory }: RevenueInventoryProps) {
  if (!inventory) return null;

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" />
            Revenue Engine Inventory
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">Audit of production-ready yield channels</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 text-[9px] font-bold text-gray-500 uppercase tracking-widest">
              <th className="pb-3 pl-2">Revenue Stream</th>
              <th className="pb-3">Type</th>
              <th className="pb-3">Operational Status</th>
              <th className="pb-3 text-right pr-2">Last Yield (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.02]">
            {inventory.map((item: any, idx) => {
              const isOperational = item.status === 'Operational';
              const isBlocked = item.status === 'Blocked' || item.status === 'Disabled';
              const isWarning = item.status === 'Misconfigured' || item.status === 'Missing credentials';

              return (
                <tr key={idx} className="group hover:bg-white/[0.01] transition-colors">
                  <td className="py-4 pl-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                        isOperational ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
                        isWarning ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 
                        'bg-red-500/10 border-red-500/20 text-red-400'
                      }`}>
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">{item.name}</div>
                        <div className="text-[9px] text-gray-600 font-mono">Health: {item.health}%</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-[10px] text-gray-400 font-medium">{item.category}</span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      {isOperational ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : 
                       isWarning ? <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> : 
                       <XCircle className="w-3.5 h-3.5 text-red-500" />}
                      <span className={`text-[10px] font-bold uppercase tracking-tight ${
                        isOperational ? 'text-emerald-400' : 
                        isWarning ? 'text-amber-400' : 
                        'text-red-400'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-right pr-2">
                    <div className="text-xs font-mono font-bold text-white">${(item.revenueContribution || 0).toLocaleString()}</div>
                    {item.revenueContribution > 0 && (
                      <div className="text-[9px] text-emerald-400 flex items-center justify-end gap-1 font-bold">
                        <ArrowUpRight className="w-2.5 h-2.5" />
                        Live Settlement
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px]">
        <div className="text-gray-500 italic">
          Audit complete. Only exposing revenue streams that are genuinely executable.
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10 rounded-lg transition">
          <Settings className="w-3.5 h-3.5" />
          Manage Rules
        </button>
      </div>
    </div>
  );
}

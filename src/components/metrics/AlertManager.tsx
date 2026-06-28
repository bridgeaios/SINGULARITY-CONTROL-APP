import React from 'react';
import { Bell } from 'lucide-react';
import CountUp from '../common/CountUp';

interface AlertManagerProps {
  rules: any[];
  alerts: any[];
  editingRuleId: string | null;
  setEditingRuleId: (id: string | null) => void;
  ruleThresholdInput: string;
  setRuleThresholdInput: (val: string) => void;
  updateAlertRule: (ruleId: string, enabled?: boolean, val?: number) => void;
}

export default function AlertManager({
  rules, alerts, editingRuleId, setEditingRuleId,
  ruleThresholdInput, setRuleThresholdInput, updateAlertRule
}: AlertManagerProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 relative flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 tracking-wider font-bold block uppercase mb-1">Intervention thresholds</span>
            <h3 className="text-sm font-semibold text-white">Metrics Alerting Rules</h3>
          </div>
        </div>

        <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1 custom-scrollbar">
          {rules.map((rule) => (
            <div 
              key={rule.id}
              className={`p-2.5 bg-[#050608]/90 border rounded-xl flex flex-col gap-1 transition ${
                rule.enabled ? 'border-white/5' : 'border-white/5 opacity-55'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-200">{rule.displayName}</span>
                <button
                  onClick={() => updateAlertRule(rule.id, !rule.enabled)}
                  className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded transition cursor-pointer ${
                    rule.enabled ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-white/5 text-gray-500'
                  }`}
                >
                  {rule.enabled ? 'ON' : 'MUTED'}
                </button>
              </div>

              {editingRuleId === rule.id ? (
                <div className="flex gap-1.5 items-center mt-1">
                  <input 
                    type="number"
                    placeholder={`${rule.threshold}`}
                    value={ruleThresholdInput}
                    onChange={(e) => setRuleThresholdInput(e.target.value)}
                    className="bg-black/60 text-white font-mono text-xs border border-cyan-800 focus:outline-none w-16 px-1.5 py-0.5 rounded"
                  />
                  <span className="text-xs text-gray-500 font-mono">{rule.unit}</span>
                  <button 
                    onClick={() => updateAlertRule(rule.id, undefined, parseFloat(ruleThresholdInput))}
                    className="bg-cyan-500 text-black font-sans font-bold text-[9px] px-1.5 py-0.5 rounded uppercase cursor-pointer"
                  >
                    Set
                  </button>
                  <button 
                    onClick={() => setEditingRuleId(null)}
                    className="text-gray-500 hover:text-white font-sans text-[9px] px-1 py-0.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                  <span>Threshold: {rule.operator === 'gt' ? '>' : '<'} <strong className="text-white"><CountUp value={rule.threshold} /></strong> {rule.unit}</span>
                  <button 
                    onClick={() => {
                      setEditingRuleId(rule.id);
                      setRuleThresholdInput(`${rule.threshold}`);
                    }}
                    className="text-cyan-450 hover:text-cyan-300 uppercase select-none text-[9px] cursor-pointer"
                  >
                    Adjust
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/5 pt-3 mt-4">
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold block mb-1">Active Alarms Log (<CountUp value={alerts.filter(a => a.status === 'active').length} />)</span>
        {alerts.filter(a => a.status === 'active').length === 0 ? (
          <p className="text-[11px] text-green-400 font-sans flex items-center gap-1">✔ System operations stable. No threshold breaches.</p>
        ) : (
          <div className="max-h-[60px] overflow-y-auto leading-relaxed text-[11.5px] font-sans text-amber-500 animate-pulse custom-scrollbar">
            {alerts.filter(a => a.status === 'active').map((alert, i) => (
              <div key={i} className="flex gap-1 items-start">
                <span className="text-red-500 font-bold font-mono">⚠️</span>
                <span>{alert.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

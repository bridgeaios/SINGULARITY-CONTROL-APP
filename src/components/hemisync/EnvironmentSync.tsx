import React, { useState, useEffect } from 'react';
import { Shield, RefreshCw, AlertCircle, CheckCircle2, Lock, Key, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchJson } from '../../utils/fetchHelper.js';

interface EnvironmentSyncProps {
  config: any;
  readiness: any;
  lastSync: string | undefined;
  onSync: () => void;
}

export default function EnvironmentSync({ config, readiness, lastSync, onSync }: EnvironmentSyncProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [newValue, setNewValue] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [successKey, setSuccessKey] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<any[]>([]);

  const fetchCredentials = async () => {
    const data = await fetchJson<any>('/api/hemisync/credentials/audit');
    if (data?.success) {
      setCredentials(data.credentials);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const handleUpdate = async (key: string, provider: string) => {
    if (!newValue.trim()) return;
    setIsUpdating(true);
    try {
      const data = await fetchJson<any>('/api/hemisync/update-credential', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: newValue, provider })
      });
      
      if (data.success) {
        setSuccessKey(key);
        setEditingKey(null);
        setNewValue('');
        setTimeout(() => setSuccessKey(null), 3000);
        onSync(); // Refresh status
        fetchCredentials();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  function ZapIcon(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 14.71L12 3l1.5 7.5L20 9.29L12 21l-1.5-7.5L4 14.71z" />
      </svg>
    );
  }

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-indigo-400" />
            Environment Hemisync
          </h3>
          <p className="text-slate-400 text-sm">
            Validating VPS environment variables against runtime requirements.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {lastSync && (
            <span className="text-[10px] font-mono text-slate-500 uppercase">
              Last Sync: {new Date(lastSync).toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={() => { onSync(); fetchCredentials(); }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-indigo-500/20"
          >
            <RefreshCw className="w-4 h-4" />
            Sync Env
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {readiness && (
          <div className="col-span-full mb-2 flex gap-3">
            {[
              { label: 'PayFast ZA', active: readiness.payfast.ready },
              { label: 'KeyForge', active: readiness.keyforge.ready },
              { label: 'Digital Twin', active: readiness.digital_twin.ready },
              { label: 'Treasury Cap', active: readiness.treasury.za_outflow_cap_active }
            ].map((item, i) => (
              <div key={i} className={`px-3 py-1.5 rounded-full border text-[9px] font-bold uppercase tracking-wider flex items-center gap-2 ${
                item.active ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                <div className={`w-1.5 h-1.5 rounded-full ${item.active ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`}></div>
                {item.label}
              </div>
            ))}
          </div>
        )}
        <div className="col-span-full bg-slate-950/50 border border-slate-800/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Lock className="w-4 h-4 text-slate-400" />
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Required Environment Variables</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {credentials.map((cred) => (
              <div key={cred.key} className="space-y-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/10 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold">{cred.key}</span>
                    <p className="text-[9px] text-gray-500 uppercase tracking-widest">{cred.provider}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {successKey === cred.key ? (
                      <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold uppercase"
                      >
                        Secured <Check className="w-3 h-3" />
                      </motion.div>
                    ) : cred.isSet ? (
                      <div className="flex items-center gap-1.5 cursor-pointer hover:bg-white/5 px-2 py-0.5 rounded transition" onClick={() => setEditingKey(editingKey === cred.key ? null : cred.key)}>
                        <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-tight">Active</span>
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      </div>
                    ) : (
                      <button 
                        onClick={() => setEditingKey(editingKey === cred.key ? null : cred.key)}
                        className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded transition group"
                      >
                        <span className="text-[9px] text-amber-400 font-bold uppercase tracking-tight group-hover:text-amber-300">Missing</span>
                        <AlertCircle className="w-3 h-3 text-amber-500 group-hover:scale-110 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
                
                <AnimatePresence>
                  {editingKey === cred.key && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center gap-2 pt-2">
                        <div className="relative flex-1">
                          <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
                          <input 
                            type="password"
                            placeholder={`Enter ${cred.key}...`}
                            value={newValue}
                            onChange={(e) => setNewValue(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-[11px] text-white focus:outline-none focus:border-indigo-500 transition-colors"
                          />
                        </div>
                        <button 
                          onClick={() => handleUpdate(cred.key, cred.provider)}
                          disabled={isUpdating || !newValue.trim()}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-bold uppercase rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          {isUpdating ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Key className="w-3 h-3" />}
                          Store
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-md">
            <Shield className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-indigo-300">Digital Twin & KeyForge Readiness</h4>
            <p className="text-xs text-indigo-400/80 mt-1 leading-relaxed">
              Encryption and Governance keys are active. These variables power the Digital Twin competition engine 
              and KeyForge signature validation for high-integrity autonomous transactions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

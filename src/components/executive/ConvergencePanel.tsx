import React, { useState } from 'react';
import { Zap, RefreshCw, AlertTriangle, CheckCircle, Shield, Layout, Settings, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchJson } from '../../utils/fetchHelper.js';

export default function ConvergencePanel() {
  const [isConverging, setIsConverging] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [step, setStep] = useState<'idle' | 'analyzing' | 'plan_ready' | 'executing' | 'complete'>('idle');

  const handleConverge = async () => {
    setStep('analyzing');
    setIsConverging(true);
    try {
      const data = await fetchJson<any>('/api/convergence/plan');
      if (data) {
        setPlan(data);
        setStep('plan_ready');
      }
    } catch (err) {
      console.error(err);
      setStep('idle');
    } finally {
      setIsConverging(false);
    }
  };

  const handleExecute = async () => {
    setStep('executing');
    try {
      const data = await fetchJson<any>('/api/convergence/execute', { method: 'POST' });
      if (data.success) {
        setStep('complete');
        setTimeout(() => {
          setStep('idle');
          setPlan(null);
        }, 5000);
      } else {
        setStep('idle');
      }
    } catch (err) {
      console.error(err);
      setStep('idle');
    }
  };

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-white/5 bg-gradient-to-br from-indigo-500/5 to-transparent">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
              HemiSync Convergence Engine
            </h3>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">Autonomous Orchestration Control</p>
          </div>
          
          <button 
            onClick={handleConverge}
            disabled={isConverging || step !== 'idle'}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20"
          >
            {isConverging ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
            Converge
          </button>
        </div>
      </div>

      <div className="p-6">
        <AnimatePresence mode="wait">
          {step === 'idle' && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 text-center space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center">
                <Activity className="w-8 h-8 text-gray-700" />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-400 font-medium">Ready for system-wide synchronization.</p>
                <p className="text-[10px] text-gray-600">Calculates priority tasks from audits, logs, and deployment drift.</p>
              </div>
            </motion.div>
          )}

          {step === 'analyzing' && (
            <motion.div 
              key="analyzing"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 space-y-6"
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
                <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-xs text-white font-bold uppercase tracking-widest">Analyzing System Integrity</p>
                <p className="text-[10px] text-gray-500 font-mono">Cross-referencing audits with Evidence Explorer...</p>
              </div>
            </motion.div>
          )}

          {step === 'plan_ready' && plan && (
            <motion.div 
              key="plan"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  Calculated Execution Plan: {plan.id}
                </h4>
                <div className="space-y-2">
                  {plan.findings.map((finding: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                      <div className={`mt-0.5 p-1 rounded ${
                        finding.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                        finding.priority === 'medium' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-blue-500/10 text-blue-400'
                      }`}>
                        <AlertTriangle className="w-3 h-3" />
                      </div>
                      <div className="flex-1">
                        <div className="text-[11px] text-white font-medium">{finding.issue}</div>
                        <div className="text-[9px] text-gray-500 mt-1 uppercase font-bold tracking-tight">Priority: {finding.priority} • Rec: {finding.recommendation}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={handleExecute}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all"
                >
                  Execute HemiSync Orchestration
                </button>
                <button 
                  onClick={() => setStep('idle')}
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-gray-400 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all"
                >
                  Reject
                </button>
              </div>
            </motion.div>
          )}

          {step === 'executing' && (
            <motion.div 
              key="executing"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 space-y-6"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                  <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
                  <span className="text-[10px] text-white font-bold uppercase">Scaling Workers</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] text-white font-bold uppercase">Syncing SFTP</span>
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="text-xs text-white font-bold uppercase tracking-widest">Orchestrating Runtime</p>
                <p className="text-[10px] text-gray-500 font-mono">Deploying containers based on audit findings...</p>
              </div>
            </motion.div>
          )}

          {step === 'complete' && (
            <motion.div 
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 text-center space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-white font-bold uppercase tracking-widest">Convergence Complete</p>
                <p className="text-[10px] text-gray-500">System integrity restored. All workers in sync.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-gray-500">
            <Settings className="w-3.5 h-3.5" />
            Policy: Autonomous
          </div>
          <div className="flex items-center gap-2 text-gray-500">
            <Layout className="w-3.5 h-3.5" />
            Mode: Aggressive
          </div>
        </div>
        <div className="text-emerald-400 font-bold uppercase tracking-tighter">Verified by Google Auth</div>
      </div>
    </div>
  );
}

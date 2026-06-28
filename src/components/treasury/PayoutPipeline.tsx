import React from 'react';
import { HardDrive, AlertTriangle, FileCode, XCircle, UserCheck, Scale, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import CountUp from '../common/CountUp';

interface PayoutPipelineProps {
  safeFounderRequests: any[];
  safeOpsRequests: any[];
  handleExecutePayoutDryRun: () => void;
  simulating: boolean;
  simulationResult: any;
  safeDestinations: any[];
  readOnly?: boolean;
}

export default function PayoutPipeline({
  safeFounderRequests,
  safeOpsRequests,
  handleExecutePayoutDryRun,
  simulating,
  simulationResult,
  safeDestinations,
  readOnly
}: PayoutPipelineProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 lg:grid-cols-3 gap-5"
    >
      <div className="lg:col-span-2 space-y-5">
        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <HardDrive className="w-4 h-4 text-cyan-400" />
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Withdrawal Queue</h3>
            </div>
            {readOnly && (
              <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest border border-amber-500/20 px-2 py-1 rounded bg-amber-500/5">
                Governed Read-Only
              </span>
            )}
          </div>
          
          <div className="space-y-4">
            {safeFounderRequests.length === 0 && safeOpsRequests.length === 0 && (
              <div className="p-12 text-center border border-dashed border-white/5 rounded-2xl">
                <p className="text-[10px] text-gray-600 uppercase font-bold tracking-widest">No Active Withdrawal Requests</p>
              </div>
            )}
            {safeFounderRequests.map((f: any) => (
              <motion.div 
                key={f.id} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white tracking-tight">{f.title}</h4>
                    <span className="text-[10px] text-gray-500 font-mono uppercase">Request: {f.id}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono font-bold text-white"><CountUp value={f.amount ?? 0} isCurrency={true} /></div>
                    <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest">Awaiting Multi-sig</span>
                  </div>
                </div>
                <div className="p-3 bg-rose-500/5 border border-rose-500/10 rounded-lg flex gap-3">
                  <AlertTriangle className="w-4 h-4 text-rose-500/40 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-rose-400 uppercase tracking-widest">Blocks Identified</span>
                    <div className="text-[10px] text-rose-300/80 leading-relaxed font-sans">
                      {f.approval_blockers?.join(' • ') || 'Treasury Sealed • Manual Approval Required'}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <FileCode className="w-4 h-4 text-cyan-400" />
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Execution Simulator</h3>
            </div>
            {!readOnly && (
              <button 
                onClick={handleExecutePayoutDryRun}
                disabled={simulating}
                className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-[9px] font-bold uppercase tracking-widest text-cyan-400 border border-cyan-500/20 rounded-xl transition cursor-pointer"
              >
                {simulating ? 'Simulating...' : 'Test Dry-Run'}
              </button>
            )}
          </div>
          <div className="bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-cyan-500/80 break-all leading-relaxed">
            PAYMENT_METHOD=EFT; ACC_MASKED=••••9841; PROTOCOL=SINGULARITY_ESCROW; SAFEGUARD=SEALED;
          </div>
        </motion.div>
      </div>

      <div className="space-y-5">
        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Multi-sig Center</h3>
          </div>
          <div className="space-y-2.5">
            {[
              { label: 'Owner Key', status: 'SIGNED', ok: true },
              { label: 'Technical Auditor', status: 'SIGNED', ok: true },
              { label: 'Swarm Auditor', status: 'SIGNED', ok: true }
            ].map((key, i) => (
              <div key={i} className="flex justify-between items-center p-2.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[10px] text-gray-500 uppercase font-mono">{key.label}</span>
                <span className={`text-[10px] font-bold ${key.ok ? 'text-emerald-500' : 'text-rose-500'}`}>{key.status}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-[#0a0c10]/40 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <Scale className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">Verified Destinations</h3>
          </div>
          <div className="space-y-2.5">
            {safeDestinations.map((dest: any) => (
              <div key={dest.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-white tracking-tight">{dest.name}</span>
                  <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest border border-emerald-500/20 px-1 py-0.5 rounded bg-emerald-500/5">Verified</span>
                </div>
                <div className="flex justify-between text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                  <span>{dest.bank_name}</span>
                  <span>{dest.bank_account_masked}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

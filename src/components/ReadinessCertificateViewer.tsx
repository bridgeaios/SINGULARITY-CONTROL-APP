import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Award, FileText, Fingerprint, Calendar, Hash } from 'lucide-react';
import { ReadinessCertificate } from '../types';

interface ReadinessCertificateViewerProps {
  certificate: ReadinessCertificate;
}

export default function ReadinessCertificateViewer({ certificate }: ReadinessCertificateViewerProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-[#0c0e14] border-2 border-indigo-500/30 rounded-[2rem] p-8 relative overflow-hidden shadow-[0_0_50px_rgba(99,102,241,0.1)]"
    >
      {/* Background Seal Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none">
        <Award className="w-96 h-96" />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row gap-12">
        {/* Certificate Sidebar */}
        <div className="md:w-1/3 space-y-8">
          <div className="flex items-center gap-4 text-indigo-400">
            <ShieldCheck className="w-12 h-12" />
            <div className="h-px flex-1 bg-gradient-to-r from-indigo-500/50 to-transparent" />
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2">Certificate ID</h3>
              <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-lg p-3">
                <Hash className="w-3.5 h-3.5 text-indigo-500" />
                <code className="text-xs font-mono text-white">{certificate.id}</code>
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2">Certification Date</h3>
              <div className="flex items-center gap-2 text-white">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span className="text-sm font-medium">{new Date(certificate.timestamp).toLocaleDateString()}</span>
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2">System Version</h3>
              <p className="text-sm text-indigo-400 font-mono font-bold">{certificate.version}</p>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5">
            <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
              <div className="flex items-center gap-2 mb-2 text-indigo-400">
                <Award className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Issuer</span>
              </div>
              <p className="text-xs font-medium text-white leading-relaxed">{certificate.issuer}</p>
            </div>
          </div>
        </div>

        {/* Certificate Main Surface */}
        <div className="flex-1 space-y-10">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white tracking-tight">Penultimate Readiness Certificate</h2>
            <p className="text-gray-500 max-w-md text-sm leading-relaxed">
              Formal certification of architectural integrity across all core Bridge AI OS subsystems. Validated via deterministic verification protocol.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {certificate.subsystems.map((sub, i) => (
              <div key={i} className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{sub.name}</span>
                  <div className={`w-1.5 h-1.5 rounded-full ${sub.status === 'verified' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white uppercase tracking-tight">{sub.status}</p>
                  <p className="text-[9px] text-gray-600 font-mono truncate">{sub.integrity_hash}</p>
                </div>
                <div className="pt-2 border-t border-white/5">
                  <span className="text-[8px] text-gray-600 font-bold uppercase block mb-1">Protocol</span>
                  <span className="text-[9px] text-indigo-400 font-mono">{sub.validation_protocol}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-indigo-500/10 to-transparent border border-indigo-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <Fingerprint className="w-8 h-8 text-indigo-400" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest block mb-1">Cryptographic Signature</span>
                <code className="text-xs font-mono text-white/50">{certificate.signature}</code>
              </div>
            </div>
            <div className="px-6 py-2 bg-indigo-500 text-white rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/20">
              {certificate.status.replace(/_/g, ' ')}
            </div>
          </div>

          <div className="flex items-center gap-2 text-gray-600">
            <FileText className="w-4 h-4" />
            <span className="text-[9px] font-bold uppercase tracking-[0.3em]">Immutable Chain Entry: Validated by Swarm Authority</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

import React from "react";
import { ShieldCheck, Award, Zap, CheckCircle2, Lock } from "lucide-react";
import { motion } from "motion/react";

interface AuthIntegrityCertificateProps {
  root: string;
  leafCount: number;
}

export default function AuthIntegrityCertificate({
  root,
  leafCount,
}: AuthIntegrityCertificateProps) {
  const shortRoot = root.substring(0, 16).toUpperCase();
  const date = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="relative overflow-hidden bg-[#0a0c10] border border-white/10 rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative flex flex-col items-center text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 15 }}
          className="p-4 bg-emerald-500/10 rounded-full border border-emerald-500/20"
        >
          <ShieldCheck className="w-12 h-12 text-emerald-400" />
        </motion.div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Identity Integrity Certificate
          </h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            This document confirms that the current authentication state is
            cryptographically anchored and audited within the Merkle Subsystem.
          </p>
        </div>

        <div className="w-full grid grid-cols-2 gap-4 py-8 border-y border-white/5">
          <div className="text-left">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
              Audit Root Anchor
            </p>
            <p className="text-sm font-mono font-bold text-white tracking-wider">
              {shortRoot}...
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
              Certified Events
            </p>
            <p className="text-sm font-mono font-bold text-white">
              {leafCount} Hashed Leaves
            </p>
          </div>
          <div className="text-left">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
              Status
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase">
                Valid
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
              Date of Audit
            </p>
            <p className="text-[10px] font-bold text-white uppercase">{date}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 pt-4">
          <div className="flex flex-col items-center gap-1">
            <Lock className="w-4 h-4 text-gray-600" />
            <span className="text-[8px] text-gray-600 font-bold uppercase tracking-widest">
              Sealed
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest">
              Active
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Award className="w-4 h-4 text-gray-600" />
            <span className="text-[8px] text-gray-600 font-bold uppercase tracking-widest">
              Verified
            </span>
          </div>
        </div>

        <div className="pt-4">
          <div className="px-6 py-2 bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-emerald-500/20">
            Penultimate Integrity Confirmed
          </div>
        </div>
      </div>
    </div>
  );
}

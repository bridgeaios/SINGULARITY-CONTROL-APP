import React from "react";
import { motion } from "motion/react";
import { Terminal, Shield, Activity, Clock } from "lucide-react";
import { GovernanceDiscoveryEvent } from "../types";

interface IntegrityLedgerViewerProps {
  ledger: GovernanceDiscoveryEvent[];
}

export default function IntegrityLedgerViewer({
  ledger,
}: IntegrityLedgerViewerProps) {
  return (
    <div className="bg-[#050608] border border-white/10 rounded-3xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <Terminal className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Unified System Integrity Ledger
            </h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
              Immutable Governance Discovery Log
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/5 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            Syncing
          </span>
        </div>
      </div>

      <div className="bg-black/50 border border-white/5 rounded-2xl p-4 h-[400px] overflow-y-auto font-mono text-[11px] scrollbar-hide space-y-2 relative">
        <div className="sticky top-0 right-0 p-2 opacity-5 pointer-events-none">
          <Shield className="w-32 h-32 text-indigo-500" />
        </div>

        {ledger.map((entry, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group hover:bg-white/5 p-2 rounded-lg transition-colors border-l-2 border-transparent hover:border-indigo-500"
          >
            <div className="flex items-center gap-4 text-gray-500 mb-1">
              <span className="text-indigo-400 font-bold">
                [{new Date(entry.timestamp).toISOString()}]
              </span>
              <span className="uppercase tracking-tighter text-[9px] font-bold bg-white/5 px-1.5 py-0.5 rounded text-gray-400">
                {entry.event_type}
              </span>
              <span
                className={`uppercase text-[9px] font-bold ${entry.status === "VERIFIED" ? "text-emerald-400" : "text-amber-400"}`}
              >
                {entry.status}
              </span>
            </div>
            <div className="pl-4 space-y-1">
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-gray-600" />
                <span className="text-gray-400">Signature:</span>
                <span
                  className={
                    entry.signature_validation === "valid"
                      ? "text-emerald-500"
                      : "text-red-400"
                  }
                >
                  {entry.signature_validation.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 text-gray-600" />
                <span className="text-gray-400">Discovery:</span>
                <span className="text-cyan-400 uppercase">
                  {entry.discovery_status}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                {Object.entries(entry.selected_sources).map(([key, val], j) => (
                  <div key={j} className="flex items-center gap-2 text-[9px]">
                    <span className="text-gray-600">{key}:</span>
                    <span
                      className={
                        val === "env" ? "text-emerald-400" : "text-red-400"
                      }
                    >
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}

        {ledger.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-2">
            <Clock className="w-8 h-8 opacity-20" />
            <p className="uppercase tracking-widest text-[10px] font-bold">
              No integrity records found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

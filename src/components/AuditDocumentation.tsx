import React from "react";
import { Shield, Book, Lock, CheckCircle2, Info } from "lucide-react";

export default function AuditDocumentation() {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-8 max-w-4xl mx-auto space-y-8 text-gray-400">
      <div className="space-y-2 border-b border-white/5 pb-6">
        <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
          <Book className="w-6 h-6 text-emerald-400" />
          Audit Subsystem Documentation
        </h2>
        <p className="text-sm">
          Public-safe documentation for the Sovereign Auth + Merkle Audit
          architecture.
        </p>
      </div>

      <section className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-400" />
          System Overview
        </h3>
        <p className="text-xs leading-relaxed">
          The Audit Subsystem provides an immutable ledger of all authentication
          and identity events within the BridgeAI OS environment. By utilizing a
          Merkle Tree architecture, the system ensures that every event is
          cryptographically anchored to a single Root Hash.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            Security Model
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-white uppercase">
                  SHA-256 Hashing
                </p>
                <p className="text-[10px]">
                  All events are hashed using the industry-standard SHA-256
                  algorithm before ledger entry.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-white uppercase">
                  Merkle Proofs
                </p>
                <p className="text-[10px]">
                  Independent verification branches allow any operator to prove
                  event inclusion without re-scanning the entire ledger.
                </p>
              </div>
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            Compliance & Integrity
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-white uppercase">
                  Immutable Audit Trail
                </p>
                <p className="text-[10px]">
                  Once a block is sealed in the Merkle Root, it cannot be
                  altered or removed without triggering an integrity alarm.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-white uppercase">
                  Identity Transparency
                </p>
                <p className="text-[10px]">
                  Superadmin activity is logged with multi-factor audit markers
                  to ensure total accountability.
                </p>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <div className="pt-8 border-t border-white/5 text-center">
        <p className="text-[10px] text-gray-600 font-mono uppercase tracking-[0.2em]">
          End of Public Documentation — Internal Access Required for Proof Logs
        </p>
      </div>
    </div>
  );
}

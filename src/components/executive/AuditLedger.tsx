import React, { useState, useEffect } from "react";
import {
  Shield,
  CheckCircle,
  Clock,
  Database,
  Lock,
  Search,
  EyeOff,
} from "lucide-react";
import { fetchJson } from "../../utils/fetchHelper.js";
import { useCapabilities } from "../../utils/useCapabilities";

export default function AuditLedger() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { isAvailable } = useCapabilities();
  const canReadLedger = isAvailable("ledger_read");

  useEffect(() => {
    if (!canReadLedger) {
      setLoading(false);
      return;
    }
    const loadAudit = async () => {
      try {
        const res = await fetchJson<any>("/api/audit/summary");
        if (res) setSummary(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAudit();
  }, [canReadLedger]);

  if (loading) return null;
  if (!canReadLedger) {
    return (
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4 opacity-50 h-full min-h-[300px]">
        <EyeOff className="w-8 h-8 text-gray-600" />
        <div className="text-center">
          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
            Audit Ledger Restricted
          </h3>
          <p className="text-[9px] text-gray-500 font-mono mt-1">
            ledger_read capability is disabled or requires operator access.
          </p>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            Sovereign Audit Ledger
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-tight">
            Cryptographically verified event stream
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <Lock className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[10px] font-bold text-emerald-400 font-mono uppercase tracking-widest">
            Merkle Sealed
          </span>
        </div>
      </div>

      <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-3 font-mono">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-gray-500 uppercase font-bold">
            Current Merkle Root
          </span>
          <span className="text-cyan-400 truncate ml-4 text-[9px]">
            {summary.merkleRoot}
          </span>
        </div>
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-gray-500 uppercase font-bold">
            Total Verified Events
          </span>
          <span className="text-white">{summary.eventCount}</span>
        </div>
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-gray-500 uppercase font-bold">
            Last Verification
          </span>
          <span className="text-gray-400">
            {new Date(summary.lastEventTimestamp).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center justify-between">
          <span>Recent Immutable Entries</span>
          <Search className="w-3.5 h-3.5 hover:text-white cursor-pointer transition-colors" />
        </h4>
        <div className="space-y-2">
          {summary.recentEvents.map((event: any, idx: number) => (
            <div
              key={idx}
              className="flex items-start gap-4 p-3 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl transition-colors group"
            >
              <div className="mt-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] text-white font-bold">
                    {event.action}
                  </span>
                  <span className="text-[9px] text-gray-600 font-mono">
                    {new Date(event.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 leading-tight">
                  {event.details}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-[8px] text-gray-700 font-bold uppercase tracking-tighter">
                    Actor: {event.userEmail || "System"}
                  </span>
                  <span className="text-[8px] text-gray-700 font-bold uppercase tracking-tighter">
                    Hash: {event.id.slice(0, 8)}...
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px]">
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Database className="w-3.5 h-3.5" />
            Storage: Distributed
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <Clock className="w-3.5 h-3.5" />
            Integrity Check: EVERY 60S
          </div>
        </div>
        <button className="text-cyan-400 font-bold uppercase hover:underline transition">
          Export Verification Proof
        </button>
      </div>
    </div>
  );
}

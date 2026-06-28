import React, { useState } from "react";
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Shield,
  Search,
  RefreshCw,
  Mail,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { fetchJson } from "../../utils/fetchHelper.js";
import { useCapabilities } from "../../utils/useCapabilities";

interface Obligation {
  id: string;
  source: string;
  type: string;
  description: string;
  amount: number;
  currency: string;
  dueDate: string;
  status: string;
  vendor: string;
  referenceEmail?: string;
}

interface FinancialObligationsProps {
  obligations: Obligation[];
  onRefresh: () => void;
}

export default function FinancialObligations({
  obligations,
  onRefresh,
}: FinancialObligationsProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const { isAvailable, isLocked, isDisabled } = useCapabilities();

  const withdrawLocked =
    isLocked("withdrawal_execute") || isDisabled("withdrawal_execute");

  const handleSyncGmail = async () => {
    setIsSyncing(true);
    try {
      await fetchJson("/api/workspace/gmail/discover");
      await fetchJson("/api/workspace/gmail/obligations");
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAction = async (id: string, action: string) => {
    setProcessingId(id);
    try {
      await fetchJson("/api/workspace/validate-obligation", {
        method: "POST",
        body: JSON.stringify({ id, action }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden font-mono">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-400" />
            Financial Intelligence (Google MCP)
          </h3>
          <p className="text-[10px] text-gray-500 uppercase tracking-tight">
            Verified Invoices & Claims Discovery
          </p>
        </div>

        <button
          onClick={handleSyncGmail}
          disabled={isSyncing}
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-indigo-500/20 transition-all"
        >
          {isSyncing ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
          Search Gmail
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 text-[9px] font-bold text-gray-500 uppercase tracking-widest">
              <th className="py-4 pl-6">Vendor / Entity</th>
              <th className="py-4">Type</th>
              <th className="py-4">Due Date</th>
              <th className="py-4">Status</th>
              <th className="py-4 text-right pr-6">Amount</th>
              <th className="py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.02]">
            <AnimatePresence>
              {obligations.map((obl) => (
                <motion.tr
                  key={obl.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="group hover:bg-white/[0.01] transition-colors"
                >
                  <td className="py-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center text-gray-400">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-white group-hover:text-cyan-400 transition-colors">
                          {obl.vendor}
                        </div>
                        <div className="text-[9px] text-gray-600 line-clamp-1">
                          {obl.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">
                      {obl.type}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                      <Clock className="w-3 h-3" />
                      {obl.dueDate}
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          obl.status === "Verified"
                            ? "bg-emerald-500"
                            : obl.status === "Scheduled"
                              ? "bg-indigo-500"
                              : obl.status === "Pending Validation"
                                ? "bg-amber-500"
                                : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-tight ${
                          obl.status === "Verified"
                            ? "text-emerald-400"
                            : obl.status === "Scheduled"
                              ? "text-indigo-400"
                              : obl.status === "Pending Validation"
                                ? "text-amber-400"
                                : "text-red-400"
                        }`}
                      >
                        {obl.status}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-right pr-6">
                    <div className="text-[11px] font-bold text-white">
                      {obl.currency} {obl.amount.toLocaleString()}
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center justify-center gap-2">
                      {obl.status === "Pending Validation" ? (
                        <>
                          <button
                            onClick={() => handleAction(obl.id, "verify")}
                            disabled={processingId === obl.id}
                            className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg border border-emerald-500/20 transition-all"
                            title="Verify"
                          >
                            {processingId === obl.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => handleAction(obl.id, "reject")}
                            disabled={processingId === obl.id}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg border border-red-500/20 transition-all"
                            title="Reject"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : obl.status === "Verified" ? (
                        <button
                          onClick={() => handleAction(obl.id, "schedule")}
                          disabled={processingId === obl.id || withdrawLocked}
                          className={`flex items-center gap-2 px-3 py-1 text-[9px] font-bold uppercase tracking-widest rounded-lg border transition-all ${
                            withdrawLocked
                              ? "bg-gray-500/10 text-gray-500 border-gray-500/20 cursor-not-allowed"
                              : "bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 border-indigo-500/30"
                          }`}
                        >
                          {processingId === obl.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Shield className="w-3 h-3" />
                          )}
                          {withdrawLocked ? "Payout Locked" : "Schedule Payout"}
                        </button>
                      ) : (
                        <div className="p-1 text-emerald-500/50">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-[10px]">
        <div className="text-gray-600">
          Cross-referenced with CRM & Treasury Ledger. Only showing verified
          obligations.
        </div>
        <div className="text-indigo-400 font-bold uppercase tracking-widest">
          Authenticated as ryanpcowan@gmail.com
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { UserProfile, VPSState } from "../types";
import {
  User,
  Cpu,
  ShieldCheck,
  Database,
  RefreshCw,
  Zap,
  Server,
} from "lucide-react";
import { motion } from "motion/react";

interface SovereignIdentityPanelProps {
  user: UserProfile;
  state: VPSState;
  onSync: () => void;
}

export default function SovereignIdentityPanel({
  user,
  state,
  onSync,
}: SovereignIdentityPanelProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "twin">("profile");
  const [isSyncing, setIsSyncing] = useState(false);

  // We'll merge the user profile and the CEO Twin data to represent the SovereignIdentity
  const ceoTwin = state.twins.find((t) => t.id === "tw-3") || state.twins[0]; // Assuming tw-3 is the primary twin

  const handleIdentitySync = async () => {
    setIsSyncing(true);
    try {
      await fetch("/api/me/sync", { method: "POST" });
      onSync();
    } catch (err) {
      console.error("Failed to sync identity graph:", err);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-widest uppercase flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            Sovereign Identity
          </h2>
          <p className="text-xs text-gray-400 font-mono tracking-widest uppercase mt-2">
            Unified Logged-In Profile & Digital Twin Surface
          </p>
        </div>
        <button
          onClick={handleIdentitySync}
          disabled={isSyncing}
          className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer group"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : "group-hover:rotate-180 transition-transform"}`}
          />
          {isSyncing ? "Synchronizing State..." : "Force Identity Sync"}
        </button>
      </div>

      <div className="flex bg-[#0a0c10] border border-white/5 p-1 rounded-xl w-full max-w-sm">
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === "profile"
              ? "bg-white/10 text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Human Profile
        </button>
        <button
          onClick={() => setActiveTab("twin")}
          className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === "twin"
              ? "bg-emerald-500/10 text-emerald-400"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          Digital Twin
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === "profile" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[#0b0c10] border border-white/10 rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-32 bg-white/[0.02] blur-3xl rounded-full" />
              <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/10 pb-4 mb-6">
                User Context
              </h3>

              <div className="space-y-6 relative z-10">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center text-2xl font-bold text-gray-300">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">
                      {user.name}
                    </h4>
                    <p className="text-xs text-gray-400 font-mono mt-1">
                      {user.email}
                    </p>
                    <div className="flex items-center gap-2 mt-3">
                      <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded text-[10px] uppercase font-bold tracking-widest">
                        {user.role}
                      </span>
                      <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[10px] uppercase font-bold tracking-widest">
                        AUTH: VALID
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="bg-black/50 border border-white/5 rounded-xl p-4">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
                      Organization
                    </div>
                    <div className="text-sm text-gray-200">
                      "Sovereign Node"
                    </div>
                  </div>
                  <div className="bg-black/50 border border-white/5 rounded-xl p-4">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
                      Department
                    </div>
                    <div className="text-sm text-gray-200">
                      "Executive"
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "twin" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[#0b0c10] border border-white/10 rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-32 bg-emerald-500/5 blur-3xl rounded-full" />
              <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/10 pb-4 mb-6 flex items-center justify-between">
                <span>Twin Context</span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                  SYNC: ONLINE
                </span>
              </h3>

              {ceoTwin ? (
                <div className="space-y-6 relative z-10">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-900/40 to-black border border-emerald-500/20 flex items-center justify-center">
                      <Cpu className="w-8 h-8 text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white">
                        {ceoTwin.name}
                      </h4>
                      <p className="text-xs text-gray-400 font-mono mt-1">
                        Model: Claude-3.5-Sonnet
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[10px] uppercase font-bold tracking-widest">
                          {ceoTwin.status}
                        </span>
                        <span className="px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded text-[10px] uppercase font-bold tracking-widest">
                          FITNESS: {ceoTwin.fitnessScore?.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4">
                    <div className="bg-black/50 border border-white/5 rounded-xl p-4">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
                        Accuracy
                      </div>
                      <div className="text-lg text-emerald-400 font-mono">
                        {ceoTwin.accuracy}%
                      </div>
                    </div>
                    <div className="bg-black/50 border border-white/5 rounded-xl p-4">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
                        Decisions
                      </div>
                      <div className="text-lg text-white font-mono">
                        {ceoTwin.decisionsMade}
                      </div>
                    </div>
                    <div className="bg-black/50 border border-white/5 rounded-xl p-4 hidden md:block">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">
                        Active Time
                      </div>
                      <div className="text-lg text-white font-mono">
                        24h 12m
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-gray-400 font-mono text-sm py-12 text-center border border-dashed border-white/10 rounded-xl">
                  No primary twin allocated to this profile.
                </div>
              )}
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-[#0b0c10] border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/10 pb-4 mb-4">
              Sovereign Link
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-mono">
                  Profile Hydration
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-mono">
                  Twin Allocation
                </span>
                <Database className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-mono">
                  Identity Graph
                </span>
                <Server className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 text-[10px] text-gray-500 leading-relaxed">
                The Sovereign Identity engine guarantees deterministic lockstep
                between the logged-in Human Profile ({user.email}) and its
                assigned Digital Twin parameters. Changes to authorization
                levels flow downward to twin operational boundaries.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

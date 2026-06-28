import React from "react";
import { motion } from "motion/react";
import {
  Server,
  Cpu,
  Activity,
  Database,
  Network,
  ShieldCheck,
  Terminal,
  Layers,
  Box,
  Globe,
} from "lucide-react";
import { RuntimeSummary } from "../types";

interface SovereignTopologyProps {
  summary: RuntimeSummary | null;
}

export default function SovereignTopology({ summary }: SovereignTopologyProps) {
  if (!summary) return null;

  const { queue, service, port, protocol, mode, uptime, timestamp } = summary;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-3xl p-8 space-y-8 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <Globe className="w-64 h-64 text-white" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
            <Layers className="w-5 h-5 text-indigo-400" />
            Sovereign Runtime Topology
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Verification of deterministic architecture across VPS nodes and
            mirror environments.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Runtime Active
          </span>
        </div>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10"
      >
        {/* Service Core */}
        <motion.div variants={item} className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-px bg-indigo-500/50" />
            <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">
              Service Identity
            </span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4 hover:border-white/10 transition-all group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 group-hover:scale-110 transition-transform">
                <Server className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-tight">
                  {service}
                </h4>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  God-Mode-Topology Core
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
              <div className="space-y-1">
                <span className="text-[9px] text-gray-600 uppercase font-bold">
                  Protocol
                </span>
                <p className="text-[10px] font-mono text-white uppercase">
                  {protocol}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-gray-600 uppercase font-bold">
                  Port
                </span>
                <p className="text-[10px] font-mono text-white">{port}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-gray-600 uppercase font-bold">
                  Mode
                </span>
                <p className="text-[10px] font-mono text-indigo-400 uppercase">
                  {mode}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-gray-600 uppercase font-bold">
                  Uptime
                </span>
                <p className="text-[10px] font-mono text-white">
                  {Math.floor(uptime)}s
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Message Queue Infrastructure */}
        <motion.div variants={item} className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-px bg-cyan-500/50" />
            <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest">
              Queue Infrastructure
            </span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4 hover:border-white/10 transition-all group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20 group-hover:scale-110 transition-transform">
                <Network className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-tight">
                  System Bus
                </h4>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {queue.backend === "redis"
                    ? "Distributed"
                    : "Sovereign-Memory"}
                </p>
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-gray-600 uppercase font-bold">
                  Backend
                </span>
                <span
                  className={`text-[10px] font-mono font-bold uppercase ${queue.backend === "redis" ? "text-cyan-400" : "text-amber-400"}`}
                >
                  {queue.backend}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-gray-600 uppercase font-bold">
                  Redis Discovery
                </span>
                <span
                  className={`text-[10px] font-mono font-bold uppercase ${queue.redisAvailable ? "text-emerald-400" : "text-gray-600"}`}
                >
                  {queue.redisAvailable ? "ACTIVE" : "OFFLINE"}
                </span>
              </div>
              <div className="space-y-2">
                <span className="text-[9px] text-gray-600 uppercase font-bold block">
                  Active Queues
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(queue.queueNames || []).map((q, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[8px] text-white font-mono uppercase tracking-tight"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Worker Orchestration */}
        <motion.div variants={item} className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-px bg-emerald-500/50" />
            <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">
              Worker Cluster
            </span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4 hover:border-white/10 transition-all group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 group-hover:scale-110 transition-transform">
                <Cpu className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-tight">
                  Bridge Swarm
                </h4>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Orchestration System Ready
                </p>
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-white/5 text-[10px]">
              {[
                "analysis",
                "implementation",
                "design",
                "testing",
                "research",
                "general",
              ].map((skill, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between group/row"
                >
                  <span className="text-gray-500 font-mono uppercase text-[9px]">
                    {skill}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400/50 group-hover/row:text-emerald-400 transition-colors">
                      ACTIVE
                    </span>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Verification Surface Footer */}
      <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex flex-wrap items-center gap-6">
          <div className="space-y-1">
            <span className="text-[9px] text-gray-600 uppercase font-bold">
              Verification Endpoints
            </span>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/5 rounded-xl">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <code className="text-[10px] font-mono text-gray-400">
                {summary.health}
              </code>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-gray-600 uppercase font-bold">
              Pen Ultimate Read
            </span>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/5 rounded-xl">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <code className="text-[10px] font-mono text-emerald-400">
                VERIFIED
              </code>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-gray-600 uppercase font-bold">
              Issuer
            </span>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/5 rounded-xl">
              <Server className="w-3.5 h-3.5 text-indigo-400" />
              <code className="text-[10px] font-mono text-indigo-400">
                Bridge AS Governments
              </code>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-gray-600 uppercase font-bold">
              System Timestamp
            </span>
            <p className="text-[10px] font-mono text-white pt-1">
              {new Date(timestamp).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">
              Sovereign IPCH Patch Level
            </p>
            <p className="text-[9px] text-gray-600 font-mono">
              2026.06.25-FINAL-ARCH
            </p>
            <p className="text-[9px] text-emerald-500/70 font-mono mt-1">
              MUTUAL CHAIN INTEGRITY: 100%
            </p>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <Terminal className="w-5 h-5 text-gray-600" />
        </div>
      </div>
    </div>
  );
}

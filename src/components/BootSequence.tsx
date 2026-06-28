import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Terminal, Shield, Activity, Lock, Cpu, Globe } from "lucide-react";

interface BootSequenceProps {
  onComplete: () => void;
}

export default function BootSequence({ onComplete }: BootSequenceProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"boot" | "verify" | "ready">("boot");

  const bootMessages = [
    "[SYSTEM] Bridge AI OS v2.8.4-SOVEREIGN",
    "[KERNEL] Initializing debian deb-cluster VPS nodes...",
    "[NETWORK] Binding to 0.0.0.0:8080 (PROXIED)",
    "[STARTUP] Mode: production | Protocol: http | Port: 8080",
    "[QUEUE] Memory worker registered for agent",
    "[WORKERS] Registered worker for skill: analysis",
    "[WORKERS] Registered worker for skill: implementation",
    "[WORKERS] Registered worker for skill: design",
    "[WORKERS] Registered worker for skill: testing",
    "[WORKERS] Registered worker for skill: research",
    "[WORKERS] Registered worker for skill: general",
    "[EVENTBUS] Redis event bus initialized",
    "[MONITOR] System monitoring active",
    "[GOAL-MGR] Database initialized at /root/data/goals.db",
    "[SVR-VERIFY] Mirroring sovereign runtime contract...",
    "[SECURITY] Cryptographic key discovery: HYDRATED",
    "[HEALTH] Health URL verified: /api/health",
    "[RUNTIME] Status: SOVEREIGN_INTEGRITY_VERIFIED",
  ];

  useEffect(() => {
    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < bootMessages.length) {
        setLogs((prev) => [...prev, bootMessages[currentLogIndex]]);
        setProgress(
          Math.round(((currentLogIndex + 1) / bootMessages.length) * 100),
        );
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => setPhase("verify"), 500);
        setTimeout(() => setPhase("ready"), 1500);
        setTimeout(onComplete, 2500);
      }
    }, 120);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[#050608] flex flex-col items-center justify-center p-6 font-mono overflow-hidden"
    >
      <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
        <div className="grid grid-cols-12 gap-4 w-full h-full p-4">
          {Array.from({ length: 144 }).map((_, i) => (
            <div
              key={i}
              className="text-[8px] text-cyan-500 overflow-hidden whitespace-nowrap"
            >
              {Math.random().toString(16)} {Math.random().toString(16)}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-2xl w-full space-y-8 relative z-10">
        <div className="flex flex-col items-center gap-6">
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(99,102,241,0.3)] relative"
          >
            <div className="absolute inset-0 bg-white/10 rounded-3xl blur-xl" />
            <Globe className="w-10 h-10 text-white relative z-10" />
          </motion.div>

          <div className="text-center space-y-2">
            <h1 className="text-xl font-bold text-white tracking-[0.3em] uppercase">
              Bridge AI OS
            </h1>
            <p className="text-[10px] text-gray-500 tracking-[0.5em] uppercase font-bold">
              Sovereign Runtime
            </p>
          </div>
        </div>

        <div className="bg-black/50 border border-white/10 rounded-2xl p-6 h-64 flex flex-col shadow-2xl relative group overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/30 group-hover:bg-indigo-500 transition-colors" />

          <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-hide mb-4">
            {logs.map((log, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[10px] flex gap-3"
              >
                <span className="text-gray-700 shrink-0">
                  {(i + 1).toString().padStart(2, "0")}
                </span>
                <span
                  className={
                    (log || "").includes("[SYSTEM]")
                      ? "text-indigo-400 font-bold"
                      : (log || "").includes("ERR")
                        ? "text-red-400"
                        : "text-gray-400"
                  }
                >
                  {log}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="space-y-3 pt-4 border-t border-white/5">
            <div className="flex justify-between items-center text-[9px] font-bold tracking-widest uppercase text-gray-500">
              <span>
                {phase === "boot"
                  ? "Kernel Initialization"
                  : phase === "verify"
                    ? "Sovereign Verification"
                    : "System Ready"}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ ease: "linear" }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            {
              icon: Lock,
              label: "Vault",
              status: progress > 30 ? "Locked" : "...",
            },
            {
              icon: Shield,
              label: "Proxy",
              status: progress > 60 ? "Active" : "...",
            },
            {
              icon: Cpu,
              label: "Swarm",
              status: progress > 90 ? "Synched" : "...",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col items-center gap-2"
            >
              <item.icon
                className={`w-4 h-4 ${item.status !== "..." ? "text-emerald-400" : "text-gray-700"}`}
              />
              <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">
                {item.label}
              </span>
              <span className="text-[9px] text-white font-mono">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

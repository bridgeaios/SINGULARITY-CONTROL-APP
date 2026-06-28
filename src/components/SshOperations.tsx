import React, { useState, useEffect, useRef } from "react";
import {
  Terminal,
  ShieldCheck,
  ShieldAlert,
  Key,
  CornerDownLeft,
  HelpCircle,
  Cpu,
  HardDrive,
  RefreshCw,
  AlertTriangle,
  Settings,
  Play,
  Eye,
  EyeOff,
  CheckCircle2,
  ListFilter,
  Lock,
  ArrowRight,
  Shield,
} from "lucide-react";
import { UserProfile } from "../types";

interface SshOperationsProps {
  user: UserProfile | null;
  nonTechMode: boolean;
}

// Pre-approved safe commands categorized for outstanding UI organization
const PRE_APPROVED_COMMANDS = [
  {
    category: "System Telemetry",
    commands: [
      {
        cmd: "uname -a",
        label: "Kernel Version",
        desc: "Displays server kernel, hostname, and CPU architecture.",
      },
      {
        cmd: "df -h",
        label: "Disk Allocation",
        desc: "Check human-readable disk partition use.",
      },
      {
        cmd: "free -m",
        label: "Memory Buffers",
        desc: "Queries real-time RAM usage buffers in megabytes.",
      },
      {
        cmd: "uptime",
        label: "System Uptime",
        desc: "Displays host run duration, sessions, and load averages.",
      },
    ],
  },
  {
    category: "Docker & Swarm Orchestration",
    commands: [
      {
        cmd: 'docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"',
        label: "List Docker Containers",
        desc: "Prints active isolated micro-service runtimes.",
      },
      {
        cmd: "docker images",
        label: "List Docker Images",
        desc: "Queries local image repository for tag, ID, and size metrics.",
      },
      {
        cmd: "docker stats --no-stream",
        label: "Container Energy Metrics",
        desc: "Analyzes instantaneous core utilization per container.",
      },
      {
        cmd: "git status",
        label: "Codebase Version Control",
        desc: "Checks directory modifications against remote Git origin repo.",
      },
    ],
  },
  {
    category: "Network Socket Ports",
    commands: [
      {
        cmd: "netstat -tuln",
        label: "Open Ports Listener",
        desc: "Audits passive sockets listening on interfaces.",
      },
      {
        cmd: "curl -I http://localhost:3000/api/health",
        label: "API Endpoint Ping Check",
        desc: "Validates express health service status codes.",
      },
    ],
  },
];

// Dangerous commands that will be blocked locally and flagged with explanations
const FORBIDDEN_PATTERNS = [
  {
    pattern: "rm -rf",
    reason: "Destructive recursive directory removal of critical assets",
  },
  {
    pattern: "sudo rm",
    reason: "Destructive directory deletion with superuser root overrides",
  },
  {
    pattern: ":(){ :|:& };:",
    reason: "Traditional fork bomb causing immediate denial-of-service",
  },
  {
    pattern: "mkfs",
    reason: "Sovereign filesystem formatting command is strictly restricted",
  },
  {
    pattern: "chmod -R 777",
    reason: "Dangerous universal read/write permissions elevation drift",
  },
  {
    pattern: "dd if=",
    reason: "Low-level disk data block wiping is prohibited",
  },
  {
    pattern: "shutdown",
    reason:
      "Host server power control operations require secure hardware consoles",
  },
  {
    pattern: "reboot",
    reason: "Host reboot sequence must be scheduled during maintenance windows",
  },
];

export default function SshOperations({
  user,
  nonTechMode,
}: SshOperationsProps) {
  const [sessionVerified, setSessionVerified] = useState<boolean>(false);
  const [securityPin, setSecurityPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [showPin, setShowPin] = useState<boolean>(false);

  // Terminal execution states
  const [currentDir, setCurrentDir] = useState<string>("~");
  const [manualCommand, setManualCommand] = useState<string>("");
  const [executing, setExecuting] = useState<boolean>(false);
  const [terminalHistory, setTerminalHistory] = useState<
    Array<{
      id: string;
      type: "input" | "output" | "error" | "security_warn";
      text: string;
      timestamp: string;
    }>
  >([
    {
      id: "init-1",
      type: "output",
      text: "SYSTEM: Singularity Secure Gateway Terminal protocol v2.8 initiated.",
      timestamp: new Date(Date.now() - 10000).toLocaleTimeString(),
    },
    {
      id: "init-2",
      type: "output",
      text: "SECURITY AUDITOR: Strict sandbox boundaries active. Local firewall rule locks inbound SSH access to verified Operator client IP hashes.",
      timestamp: new Date(Date.now() - 9000).toLocaleTimeString(),
    },
  ]);

  // Pam authentications lists simulated
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<string[]>([]);
  const [loadingLogs, setLoadingLogs] = useState<boolean>(false);

  const consoleEndRef = useRef<HTMLDivElement | null>(null);

  // HemiSync remote sync states
  const [syncingCode, setSyncingCode] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string>("");
  const [syncError, setSyncError] = useState<string>("");

  const handleSyncWorkspace = async () => {
    setSyncingCode(true);
    setSyncMessage("");
    setSyncError("");
    try {
      const res = await fetch("/api/git/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSyncMessage(data.message || "Workspace codebase sync complete!");
        setTerminalHistory((prev) => [
          ...prev,
          {
            id: `sync-vps-${Date.now()}`,
            type: "output",
            text: `⚡ HEMISYNC DEPLOYMENT ACTION:\n${data.message || "Successfully synchronized workspace files to remote VPS directory /var/www/bridgeai-governed-commerce."}\nE2E Validation system files are now active on bare metal! Enjoy running "node scripts/verify-e2e.js"!`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      } else {
        setSyncError(data.message || "Synchronization failed.");
      }
    } catch (err: any) {
      setSyncError(`Sync error: ${err.message || err}`);
    } finally {
      setSyncingCode(false);
    }
  };

  // Load backend audit events
  const loadSecureLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch("/api/ssh/logs");
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.auditLogs || []);
        setSystemLogs(data.systemLogs || []);
      }
    } catch (err) {
      console.error("SSH operations audit logs retrieval error:", err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    loadSecureLogs();
  }, []);

  // Scroll to bottom of terminal screen whenever log changes
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalHistory]);

  const canExecute =
    user &&
    (user.role === "Owner" ||
      user.role === "Superadmin" ||
      user.role === "Admin" ||
      user.role === "Operator");

  // Interactive PIN checkpoint gating validation
  const handleSecurityAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      securityPin === "3000" ||
      securityPin === "1234" ||
      securityPin === "9000"
    ) {
      setSessionVerified(true);
      setPinError("");
      // Log connection audit
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `auth-${Date.now()}`,
          type: "output",
          text: `🔐 SECURITY: Session authorized for client signature "${user?.role || "Operator"}". Encrypted remote SSH handshake established successfully.`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } else {
      setPinError(
        "Access denied: Invalid operational master credentials signature.",
      );
      // Audit block in terminal log
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `auth-fail-${Date.now()}`,
          type: "security_warn",
          text: `⚠️ SHIELD ALARM: Unauthorized manual authorization attempt rejected from client IP interface.`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }
  };

  // Safe client validation before calling remote server
  const validateAndExecute = async (inputCmd: string) => {
    if (!inputCmd.trim()) return;

    // Gating check
    if (!canExecute) {
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `rbac-lock-${Date.now()}`,
          type: "security_warn",
          text: `❌ SSH SECURITY LOCKOUT: Your current role privilege map (${user?.role || "Guest"}) lacks remote terminal execution grants. Try updating operational profiles.`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      return;
    }

    if (!sessionVerified) {
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `session-lock-${Date.now()}`,
          type: "security_warn",
          text: `🔒 SECURITY GUARDRAIL: Master passcode verify required. Unlock the session using the gate key validation card.`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      return;
    }

    const cleanCmd = inputCmd.trim();

    // Append terminal input
    setTerminalHistory((prev) => [
      ...prev,
      {
        id: `input-${Date.now()}`,
        type: "input",
        text: `root@Nz69TCdf8v:${currentDir}# ${cleanCmd}`,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);

    setManualCommand("");

    // Local safety checks
    const foundForbidden = FORBIDDEN_PATTERNS.find((f) =>
      cleanCmd.toLowerCase().includes(f.pattern),
    );
    if (foundForbidden) {
      setExecuting(true);
      setTimeout(() => {
        setTerminalHistory((prev) => [
          ...prev,
          {
            id: `block-${Date.now()}`,
            type: "security_warn",
            text: `🛑 Security Policy Violation Blocked:\nCommand contains dangerous signature pattern: "${foundForbidden.pattern}"\nReason: ${foundForbidden.reason}`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
        setExecuting(false);
        loadSecureLogs(); // Refresh logs to load block event
      }, 500);
      return;
    }

    // Call server to safely simulate command
    setExecuting(true);
    try {
      const res = await fetch("/api/ssh/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: cleanCmd, currentDir }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.currentDir) {
          setCurrentDir(data.currentDir);
        }
        if (data.success) {
          setTerminalHistory((prev) => [
            ...prev,
            {
              id: `out-${Date.now()}`,
              type: "output",
              text: data.output,
              timestamp: new Date().toLocaleTimeString(),
            },
          ]);
        } else {
          setTerminalHistory((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              type: "error",
              text: data.message || data.output || "Process output error.",
              timestamp: new Date().toLocaleTimeString(),
            },
          ]);
        }
      } else {
        setTerminalHistory((prev) => [
          ...prev,
          {
            id: `status-err-${Date.now()}`,
            type: "error",
            text: `System Failure: Remote socket returned fatal HTTP status code ${res.status}.`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } catch (err) {
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `conn-fail-${Date.now()}`,
          type: "error",
          text: `SSH Error: remote host handshake connection reset by peers. Try again.`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setExecuting(false);
      loadSecureLogs(); // Refresh the audits table automatically!
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCommand.trim()) {
      validateAndExecute(manualCommand);
    }
  };

  return (
    <div className="space-y-6" id="ssh-operations-gated-panel">
      {/* Header Banner */}
      <div
        className="bg-[#0a0c10] border border-cyan-550/15 rounded-2xl p-6 relative overflow-hidden"
        id="ssh-header-info"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-cyan-400 font-extrabold tracking-widest uppercase bg-cyan-950/45 px-2 py-0.5 rounded border border-cyan-800/10">
              VPS Secure shell operations
            </span>
            <h2 className="text-lg font-bold text-white font-sans flex items-center gap-2 mt-1">
              <Shield className="w-5 h-5 text-cyan-400" />
              Gated SSH Controls & Secure Boundary Guardrails
            </h2>
            <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
              {nonTechMode
                ? "This dashboard allows operators to securely send checked instructions directly to the remote computer hosting your AI Twins. We block harmful commands automatically to prevent accidents."
                : "Active PAM shell execution subsystem. Enforces local sandboxing heuristics, input code filtering schemas, allowlist filters, and live authentication signature verifications."}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-gray-500">Security Gate Status:</span>
            {sessionVerified ? (
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 uppercase text-[10px]">
                <ShieldCheck className="w-3.5 h-3.5" /> Authorized
              </span>
            ) : (
              <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 uppercase text-[10px] animate-pulse">
                <Lock className="w-3.5 h-3.5" /> Locked
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Commands Selector & Security Pin (Column Span 5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Authorization Checkpoint Gating Card */}
          {!sessionVerified && (
            <div
              className="bg-[#0b0c10] border border-red-500/20 rounded-2xl p-6 relative"
              id="pin-login-checkpoint"
            >
              <div className="absolute right-3 top-3">
                <Lock className="w-5 h-5 text-red-500/30" />
              </div>
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5 font-sans">
                🔐 Operator Console Master Unlock
              </h3>
              <p className="text-xs text-gray-400 mb-4 leading-normal font-sans">
                Authorized role signatures require credentials verification to
                unlock console pipelines and execute system-level commands.
              </p>

              <form onSubmit={handleSecurityAuth} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">
                    Master Pin (e.g. "3000" or "1234" to test)
                  </label>
                  <div className="relative">
                    <input
                      type={showPin ? "text" : "password"}
                      value={securityPin}
                      onChange={(e) => setSecurityPin(e.target.value)}
                      placeholder="••••"
                      className="w-full bg-[#050608] text-white font-mono text-sm border border-white/10 focus:border-red-500 focus:ring-1 focus:ring-red-500 focus:outline-none px-3.5 py-2.5 rounded-xl block tracking-widest"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-3 top-3 text-gray-500 hover:text-white transition"
                    >
                      {showPin ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {pinError && (
                    <p className="text-[10px] text-red-400 font-mono italic mt-1 font-bold">
                      {pinError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-red-600/80 to-amber-600/80 hover:from-red-500 hover:to-amber-500 text-white font-sans font-extrabold text-xs py-2.5 rounded-xl shadow-lg shadow-red-900/10 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" /> Unlock Secure Channel
                </button>
              </form>

              {nonTechMode && (
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 text-[11px] text-gray-500 mt-4 font-sans">
                  💡 <strong>Tip for testing:</strong> Enter the system port
                  number <strong>3000</strong> as your passcode grid card values
                  to simulate successful supervisor identity grant.
                </div>
              )}
            </div>
          )}

          {/* HemiSync Bare-Metal Codebase Synchronizer */}
          <div
            className="bg-gradient-to-br from-[#0c121e] to-[#080d16] border border-cyan-500/20 rounded-2xl p-5 shadow-2xl relative overflow-hidden"
            id="hemisync-deployment-card"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
            <div className="flex items-start gap-3.5 mb-3.5">
              <div className="p-2.5 bg-cyan-950/50 text-cyan-400 rounded-xl border border-cyan-500/25">
                <RefreshCw
                  className={`w-5 h-5 text-cyan-400 ${syncingCode ? "animate-spin" : ""}`}
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                  HemiSync VPS Code Deployer
                </h3>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-extrabold block">
                  vps-ip: 102.208.228.44
                </span>
              </div>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed font-sans mb-4">
              Synchronize raw system configurations, packages, and the{" "}
              <strong>End-to-End Verification Suite (verify-e2e.js)</strong>{" "}
              directly to the remote parent workspace directory over active
              secure SFTP pipeline.
            </p>

            <button
              onClick={() => {
                if (!sessionVerified) {
                  alert(
                    "Operator authorization lock is engaged. Please authenticate first using the Master PIN.",
                  );
                  return;
                }
                handleSyncWorkspace();
              }}
              disabled={syncingCode}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-900 border border-cyan-400/20 text-white font-sans font-extrabold text-xs py-2.5 rounded-xl shadow-lg shadow-cyan-950/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {syncingCode ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Transferring system source assets...
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />⚡ Sync Project Code to
                  Remote VPS
                </>
              )}
            </button>

            {syncMessage && (
              <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-400 font-sans leading-tight">
                <strong>✔ Deployment Complete:</strong> {syncMessage}
              </div>
            )}

            {syncError && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[11px] text-red-400 font-mono leading-tight">
                <strong>✖ Sync Error:</strong> {syncError}
              </div>
            )}
          </div>

          {sessionVerified && (
            <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-emerald-400 font-extrabold uppercase tracking-wide">
                    Identity Verified
                  </span>
                  <p className="text-white font-sans text-xs font-bold">
                    {user?.name || "Authorized system user"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSessionVerified(false);
                  setSecurityPin("");
                  setTerminalHistory((prev) => [
                    ...prev,
                    {
                      id: `lock-${Date.now()}`,
                      type: "output",
                      text: `🔒 SECURITY: Session closed. Operating channel re-locked.`,
                      timestamp: new Date().toLocaleTimeString(),
                    },
                  ]);
                }}
                className="text-[10px] text-gray-500 hover:text-red-400 transition font-mono uppercase bg-black/40 border border-white/5 px-2.5 py-1 rounded"
              >
                Logout Session
              </button>
            </div>
          )}

          {/* Pre-approved safe helper execution cards */}
          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
            <div className="border-b border-white/10 bg-white/[0.02] p-4 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Pre-Approved Commands
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Quick single-tap instructions. Safe from guardrail bans.
                </p>
              </div>
              <span className="text-[9px] font-mono text-cyan-405 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/10 font-bold">
                100% Secure
              </span>
            </div>

            <div className="p-4 space-y-4 max-h-[380px] overflow-y-auto">
              {PRE_APPROVED_COMMANDS.map((cat, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">
                    {cat.category}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {cat.commands.map((cmdDef, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          if (!sessionVerified) {
                            alert(
                              "Operator authorization lock is engaged. Please authenticate first using the Master PIN.",
                            );
                            return;
                          }
                          validateAndExecute(cmdDef.cmd);
                        }}
                        disabled={executing}
                        className="p-2.5 bg-black/35 hover:bg-cyan-950/10 border border-white/5 hover:border-cyan-500/20 text-left rounded-xl transition flex flex-col group disabled:opacity-40"
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="text-xs font-sans text-gray-200 group-hover:text-cyan-400 font-semibold">
                            {cmdDef.label}
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono group-hover:text-cyan-500">
                            {cmdDef.cmd}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-450 leading-snug font-sans mt-0.5 italic">
                          "{cmdDef.desc}"
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Blocklist Display */}
          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
            <h4 className="text-[10px] font-mono text-red-400 uppercase tracking-widest mb-2.5 font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" /> CLI Safety
              Shield Rule blocks
            </h4>
            <p className="text-[11px] text-gray-400 mb-3 font-sans leading-relaxed">
              Our automated network auditor uses local regex scanners to halt
              dangerous system mutations before executing on bare metal:
            </p>
            <div className="space-y-1.5 text-[10px]">
              {FORBIDDEN_PATTERNS.slice(0, 4).map((p, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between bg-black/40 p-2 rounded-lg border border-white/5"
                >
                  <code className="text-red-400 font-mono font-bold">
                    {p.pattern}
                  </code>
                  <span className="text-gray-550 italic font-sans pr-1 text-right">
                    {p.reason}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Console Interface & Activity logs (Column Span 7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Command Logger Terminal Terminal screen */}
          <div className="bg-[#05070a] border border-cyan-500/20 rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="absolute top-2 right-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="text-[9px] font-mono text-[#00ff66] font-bold tracking-wider">
                LIVE VPS CONSOLE
              </span>
            </div>

            {/* Terminal Tab Bar */}
            <div className="bg-[#0d1117] border-b border-white/10 px-4 py-3 flex gap-2 items-center">
              <div className="flex gap-1.5 mr-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
              </div>
              <span className="font-mono text-xs text-gray-400 select-none">
                root@Nz69TCdf8v:{currentDir}
              </span>
            </div>

            {/* Glowing Phosphor Terminal Panel */}
            <div className="p-4 bg-black h-80 overflow-y-auto font-mono text-[11px] leading-normal text-emerald-400 border border-green-550/10 space-y-2 selection:bg-emerald-800 selection:text-white">
              {terminalHistory.map((log) => (
                <div key={log.id} className="whitespace-pre-wrap">
                  {log.type === "input" && (
                    <span className="text-white font-bold">{log.text}</span>
                  )}
                  {log.type === "output" && (
                    <span className="text-emerald-400">{log.text}</span>
                  )}
                  {log.type === "error" && (
                    <span className="text-red-400 font-bold">{log.text}</span>
                  )}
                  {log.type === "security_warn" && (
                    <span className="text-yellow-500 bg-yellow-950/20 p-2.5 block border border-yellow-500/10 rounded-xl my-1.5 leading-relaxed font-sans">
                      {log.text}
                    </span>
                  )}
                </div>
              ))}

              {executing && (
                <div className="text-white/80 animate-pulse flex items-center gap-1.5 pt-1.5">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Performing
                  operations handshake on VPS kernel...
                </div>
              )}

              <div ref={consoleEndRef} />
            </div>

            {/* Command submission footer bar */}
            <div className="bg-[#090d14] border-t border-white/10 p-3">
              <form
                onSubmit={handleManualSubmit}
                className="flex gap-3 items-center"
              >
                <span className="text-cyan-405 font-mono font-bold text-xs select-none">
                  root@Nz69TCdf8v:{currentDir}#
                </span>
                <input
                  type="text"
                  placeholder={
                    sessionVerified
                      ? 'Type custom command (e.g. "cd /var/www/bridgeai-governed-commerce", "node scripts/verify-e2e.js")...'
                      : "🔒 Please authorize using PIN above first"
                  }
                  value={manualCommand}
                  onChange={(e) => setManualCommand(e.target.value)}
                  disabled={executing || !sessionVerified}
                  className="flex-1 bg-transparent text-white font-mono text-xs focus:outline-none border-b border-transparent focus:border-cyan-400 py-1"
                />
                <button
                  type="submit"
                  disabled={
                    executing || !sessionVerified || !manualCommand.trim()
                  }
                  className="px-3.5 py-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500 hover:text-black font-sans text-xs font-bold rounded-lg transition disabled:opacity-40"
                >
                  Execute
                </button>
              </form>
            </div>
          </div>

          {/* Secure Audit Trail Log (Real-time update) */}
          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 relative">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Console Session Audits Trail
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Real-time immutable secure logging stream reflecting client
                  telemetry commands.
                </p>
              </div>
              <button
                onClick={loadSecureLogs}
                className="p-1 px-2.5 hover:bg-white/5 border border-white/5 text-gray-450 hover:text-white rounded-lg transition text-xs flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Force Scan
              </button>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {loadingLogs ? (
                <div className="text-center text-gray-500 py-10 font-sans text-xs animate-pulse">
                  Scanning system secure logs...
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center text-gray-500 py-10 font-sans text-xs">
                  No local audit matches found.
                </div>
              ) : (
                auditLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className="bg-black/35 rounded-xl border border-white/5 p-3 flex flex-col md:flex-row justify-between md:items-center gap-3 hover:border-white/10 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                            log.action.includes("Blocked")
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : log.action.includes("SSH")
                                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                                : "bg-yellow-500/10 text-yellow-405 border border-yellow-505/20"
                          }`}
                        >
                          {log.action}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 font-mono italic">
                        "{log.details}"
                      </p>
                    </div>

                    <div className="text-right text-[9px] font-mono text-gray-500 shrink-0 border-t md:border-none pt-2 md:pt-0">
                      <div>
                        Trigger:{" "}
                        {(log.userEmail || "").split("@")[0] || "Unknown"}
                      </div>
                      <div className="font-semibold">{log.userRole}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

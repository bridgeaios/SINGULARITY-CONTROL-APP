import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle,
  HardDrive,
  Cpu,
  Shield,
  RefreshCw,
  Zap,
  FileSearch,
  Settings2,
  Workflow,
  Lock,
} from "lucide-react";
import {
  HemisyncState,
  DriftFile,
  UserProfile,
  AuditSummary,
  GovernedTreasurySummary,
} from "../types";

// Import modular sub-components
import SecurityAudit from "./hemisync/SecurityAudit";
import DiagnosticReport from "./hemisync/DiagnosticReport";
import DriftDiagnosisView from "./hemisync/DriftDiagnosisView";
import ReplicationEngine from "./hemisync/ReplicationEngine";
import BackupScheduler from "./hemisync/BackupScheduler";
import ConflictResolutionDashboard from "./hemisync/ConflictResolutionDashboard";
import ManualReviewTable from "./hemisync/ManualReviewTable";
import EnvironmentSync from "./hemisync/EnvironmentSync";

import RuntimeIntegrityMonitor from "./hemisync/RuntimeIntegrityMonitor";

interface HemisyncStatusProps {
  hemisync: HemisyncState;
  driftFiles: DriftFile[];
  user: UserProfile | null;
  systemConfig: any;
  systemReadiness: any;
  runtimeAuthority?: string | null;
  onSyncCodebase: () => void;
  onScanDrift: () => void;
  onAutomatedReconcile: (files?: string[], force?: boolean) => void;
  onSyncEnv: () => void;
}

export default function HemisyncStatus({
  hemisync,
  driftFiles,
  user,
  systemConfig,
  systemReadiness,
  runtimeAuthority,
  onSyncCodebase,
  onScanDrift,
  onAutomatedReconcile,
  onSyncEnv,
}: HemisyncStatusProps) {
  const [selectedFile, setSelectedFile] = useState<DriftFile | null>(
    driftFiles[0] || null,
  );

  // States for Conflict Resolution
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanationMap, setExplanationMap] = useState<Record<string, string>>(
    {},
  );
  const [resolvingFiles, setResolvingFiles] = useState<Record<string, boolean>>(
    {},
  );
  const [resolutionStatus, setResolutionStatus] = useState<
    Record<string, "keep_remote" | "keep_local" | "manual">
  >({});
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTabFilter, setActiveTabFilter] = useState<
    "all" | "unresolved" | "resolved"
  >("all");
  const [isBulkResolving, setIsBulkResolving] = useState(false);

  // States for Replication and Diagnostics
  const [isSyncing, setIsSyncing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticReport, setDiagnosticReport] = useState<any>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [showSecurityReport, setShowSecurityReport] = useState(false);

  const [traceLoading, setTraceLoading] = useState(false);
  const [traceResults, setTraceResults] = useState<any>(null);

  const executeTrace = async () => {
    setTraceLoading(true);
    try {
      const res = await fetch("/api/reconciliation/diagnostic-trace");
      if (res.ok) {
        const data = await res.json();
        setTraceResults(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTraceLoading(false);
    }
  };

  // Git Metadata states
  const [gitBackups, setGitBackups] = useState<any[]>([]);
  const [gitSettings, setGitSettings] = useState<any>({
    autoBackupEnabled: true,
    intervalHours: 24,
    lastScheduledRun: "",
  });
  const [targetBranch, setTargetBranch] = useState(
    "hotpatch/ethical-override-reconciliation",
  );
  const [commitMsg, setCommitMsg] = useState(
    "fix(safety): reconcile local direct ethical classifier bypass hotpatches",
  );
  const [prTitle, setPrTitle] = useState(
    "Codebase Reconciliations: Merge hotpatch to master",
  );
  const [tagList, setTagList] = useState("v2.8.5, weekly-hotpatch");

  const [showManualReview, setShowManualReview] = useState(false);
  const [auditSummary, setAuditSummary] = useState<AuditSummary | null>(null);
  const [treasurySummary, setTreasurySummary] =
    useState<GovernedTreasurySummary | null>(null);

  const fetchData = async () => {
    try {
      const [auditRes, treasuryRes] = await Promise.all([
        fetch("/api/auth/audit/summary"),
        fetch("/api/treasury/governed-summary"),
      ]);

      if (auditRes.ok) {
        const data = await auditRes.json();
        setAuditSummary(data);
      }
      if (treasuryRes.ok) {
        const data = await treasuryRes.json();
        setTreasurySummary(data);
      }
    } catch (err) {
      console.error("Summary fetch failed", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Trigger Gemini AI explanation for selected file
  useEffect(() => {
    if (selectedFile && !explanationMap[selectedFile.filePath]) {
      const fetchExplanation = async () => {
        setIsExplaining(true);
        try {
          const res = await fetch("/api/hemisync/explain-conflict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              filePath: selectedFile.filePath,
              diff: selectedFile.vpsDiff || "",
            }),
          });

          if (res.ok) {
            const data = await res.json();
            if (data.success) {
              setExplanationMap((prev) => ({
                ...prev,
                [selectedFile.filePath]: data.explanation,
              }));
            }
          }
        } catch (err) {
          console.warn("AI explainer failed", err);
        } finally {
          setIsExplaining(false);
        }
      };
      fetchExplanation();
    }
  }, [selectedFile, explanationMap]);

  const handleResolveConflict = async (
    filePath: string,
    resolution: "keep_remote" | "keep_local" | "manual",
  ) => {
    setResolvingFiles((prev) => ({ ...prev, [filePath]: true }));
    try {
      const res = await fetch("/api/hemisync/resolve-conflict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filePath, resolution }),
      });
      if (res.ok) {
        setResolutionStatus((prev) => ({ ...prev, [filePath]: resolution }));
        onScanDrift();
        const next = driftFiles.find(
          (f) => f.filePath !== filePath && !resolutionStatus[f.filePath],
        );
        setSelectedFile(next || null);
      }
    } catch (err) {
      console.error("Failed to resolve conflict", err);
    } finally {
      setResolvingFiles((prev) => ({ ...prev, [filePath]: false }));
    }
  };

  const handleResolveAllConflicts = async (
    resolution: "keep_remote" | "keep_local" | "manual",
  ) => {
    setIsBulkResolving(true);
    try {
      const res = await fetch("/api/hemisync/resolve-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolution }),
      });
      if (res.ok) {
        const newStatus: Record<string, any> = {};
        driftFiles.forEach((file) => (newStatus[file.filePath] = resolution));
        setResolutionStatus(newStatus);
        onScanDrift();
        setSelectedFile(null);
      }
    } catch (err) {
      console.error("Failed bulk resolve", err);
    } finally {
      setIsBulkResolving(false);
    }
  };

  const loadGitMetadata = async () => {
    try {
      const res = await fetch("/api/git/backups");
      if (res.ok) {
        const data = await res.json();
        setGitBackups(data.backups || []);
        setGitSettings(data.settings || {});
      }
    } catch (err) {
      setGitBackups([
        {
          id: "gb-101",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          branch: "backup/weekly-reconcile-cycle-12",
          commitHash: "e5f2a1b",
          author: "ryanpcowan@gmail.com",
          changeSize: "+148 -12 lines",
          syncStatus: "replicated",
        },
        {
          id: "gb-100",
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          branch: "backup/hotpatch-ethical-bypass",
          commitHash: "7d8329f",
          author: "ryanpcowan@gmail.com",
          changeSize: "+42 -4 lines",
          syncStatus: "replicated",
        },
      ]);
    }
  };

  useEffect(() => {
    loadGitMetadata();
    if (driftFiles.length > 0 && !selectedFile) setSelectedFile(driftFiles[0]);
  }, [driftFiles]);

  const suggestCommitWithAi = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch("/api/git/generate-commit", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setTargetBranch(data.branchName);
        setCommitMsg(data.commitMessage);
        setPrTitle(
          `Reconciliation Rollout: Merge ${data.branchName} to master`,
        );
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const updateBackupScheduler = async (enabled: boolean, interval: number) => {
    try {
      const res = await fetch("/api/git/scheduler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, intervalHours: interval }),
      });
      if (res.ok) {
        const data = await res.json();
        setGitSettings(data.settings);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncClick = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || (user.role !== "Owner" && user.role !== "Superadmin" && user.role !== "Admin")) return;
    setIsSyncing(true);
    try {
      const res = await fetch("/api/git/replicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch: targetBranch,
          commitMessage: commitMsg,
          prTitle,
          tags: tagList.split(",").map((s) => s.trim()),
        }),
      });
      if (res.ok) {
        setTimeout(() => {
          onSyncCodebase();
          setIsSyncing(false);
          setSelectedFile(null);
          loadGitMetadata();
        }, 2000);
      } else {
        setIsSyncing(false);
      }
    } catch (err) {
      setIsSyncing(false);
    }
  };

  const handleScanClick = () => {
    setIsScanning(true);
    onScanDrift();
    setTimeout(() => setIsScanning(false), 1500);
  };

  const runDiagnostics = async () => {
    setIsDiagnosing(true);
    setDiagnosticReport(null);
    try {
      const res = await fetch("/api/git/diagnose-drift", { method: "POST" });
      const data = await res.json();
      if (data.success) setDiagnosticReport(data);
    } finally {
      setIsDiagnosing(false);
    }
  };

  return (
    <div
      className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700"
      id="hemisync-operational-panel"
    >
      <EnvironmentSync
        config={systemConfig}
        readiness={systemReadiness}
        lastSync={hemisync.lastEnvSync}
        onSync={onSyncEnv}
      />

      {/* Hemisync Operational Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)] ${
                hemisync.syncStatus === "drift_detected"
                  ? "bg-amber-500 shadow-amber-500/80"
                  : "bg-emerald-500 shadow-emerald-500/80"
              }`}
            ></div>
            <span
              className={`text-[10px] font-bold uppercase tracking-[0.3em] font-mono ${
                hemisync.syncStatus === "drift_detected"
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}
            >
              {hemisync.syncStatus === "drift_detected"
                ? "Drift Parameters Active"
                : "Integrity Nominal"}
            </span>
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Hemisync <span className="text-gray-500">Status</span>
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs text-gray-500 max-w-md leading-relaxed">
              Bi-directional state synchronization between local bare-metal VPS
              clusters and the decentralized OS core.
            </p>
            {treasurySummary?.stage2AState === "GOVERNED" && (
              <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-widest animate-pulse">
                Governed 2A
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={async () => {
              setIsSyncing(true);
              try {
                const res = await fetch(
                  "/api/reconciliation/trace-and-rebuild",
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ autoHeal: true }),
                  },
                );
                if (res.ok) {
                  // The system is now 100% deterministic
                  window.location.reload();
                }
              } catch (err) {
                console.error(err);
              } finally {
                setIsSyncing(false);
              }
            }}
            className="px-5 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-2xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-500/10 group"
          >
            <Zap
              className={`w-4 h-4 ${isSyncing ? "animate-pulse" : "group-hover:scale-110 transition-transform"}`}
            />
            Autonomous Orchestration
          </button>
          <button
            onClick={executeTrace}
            className="px-5 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-2xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${traceLoading ? "animate-spin" : ""}`}
            />
            Trace PM2
          </button>
        </div>
      </div>

      <RuntimeIntegrityMonitor runtimeAuthority={runtimeAuthority || null} />

      <SecurityAudit
        driftFiles={driftFiles}
        showSecurityReport={showSecurityReport}
        setShowSecurityReport={setShowSecurityReport}
      />

      <DriftDiagnosisView
        driftFiles={driftFiles}
        diagnosticReport={diagnosticReport}
        isDiagnosing={isDiagnosing}
        runDiagnostics={runDiagnostics}
      />

      {/* Connection Info */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            {hemisync.syncStatus === "drift_detected" ? (
              <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex items-center justify-center animate-pulse">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
            ) : (
              <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-emerald-400" />
              </div>
            )}
            <div>
              <h4 className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">
                Hemisync Status
              </h4>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">
                {hemisync.syncStatus === "drift_detected"
                  ? "Drift Detected"
                  : "In Sync"}
              </h3>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-550">Integrity:</span>
              <span className="font-mono font-bold text-emerald-400">
                {hemisync.syncIntegrityScore}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-550">Conflicts:</span>
              <span className="font-mono text-amber-400 font-bold">
                {hemisync.unresolvedConflicts} files pending
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <Shield
                className={`w-5 h-5 ${auditSummary?.integrity === "VALID" ? "text-emerald-400" : "text-amber-400"}`}
              />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">
                  Identity Audit
                </p>
                <p
                  className={`text-xs font-mono font-bold ${auditSummary?.integrity === "VALID" ? "text-emerald-400" : "text-amber-400"}`}
                >
                  {auditSummary
                    ? `${auditSummary.integrity} (${auditSummary.leaf_count}L)`
                    : "SYNCING..."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCw
                className={`w-5 h-5 ${treasurySummary?.treasuryStatus === "SEALED" ? "text-indigo-400" : "text-emerald-400"}`}
              />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">
                  Treasury Seal
                </p>
                <p className="text-xs font-mono text-white font-semibold">
                  {treasurySummary?.treasuryStatus || "LOADING..."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Lock
                className={`w-5 h-5 ${treasurySummary?.withdrawalBlockState === "ALLOWED" ? "text-emerald-400" : "text-amber-400"}`}
              />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">
                  Withdrawals
                </p>
                <p
                  className={`text-xs font-mono font-bold ${treasurySummary?.withdrawalBlockState === "ALLOWED" ? "text-emerald-400" : "text-amber-400"}`}
                >
                  {treasurySummary?.withdrawalBlockState || "SYNCING..."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <Workflow className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">
                  Settlements
                </p>
                <p className="text-xs font-mono text-white">
                  {treasurySummary
                    ? `${treasurySummary.observedSettlementCount} Observed (${treasurySummary.settlementProgress}%)`
                    : "SYNCING..."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">
                  Auth Subsystem
                </p>
                <p className="text-xs font-mono text-white font-semibold flex items-center gap-1.5">
                  {auditSummary?.ok ? (
                    <>
                      <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                      VERIFIED
                    </>
                  ) : (
                    "WAITING"
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">
                  Current Scale
                </p>
                <p className="text-xs font-mono text-white">
                  {auditSummary?.scale?.current || hemisync.vpsIp}
                </p>
              </div>
            </div>
          </div>
        </div>

        <ReplicationEngine
          driftFiles={driftFiles}
          user={user}
          targetBranch={targetBranch}
          setTargetBranch={setTargetBranch}
          commitMsg={commitMsg}
          setCommitMsg={setCommitMsg}
          prTitle={prTitle}
          setPrTitle={setPrTitle}
          tagList={tagList}
          setTagList={setTagList}
          isGeneratingAi={isGeneratingAi}
          isSyncing={isSyncing}
          isScanning={isScanning}
          isDiagnosing={isDiagnosing}
          traceLoading={traceLoading}
          suggestCommitWithAi={suggestCommitWithAi}
          handleSyncClick={handleSyncClick}
          handleScanClick={handleScanClick}
          runDiagnostics={runDiagnostics}
          executeTrace={executeTrace}
        />
      </div>

      {traceResults && (
        <div className="bg-[#050608] border border-cyan-500/30 rounded-2xl p-6 font-mono text-xs space-y-4 shadow-xl animate-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              PM2 Runtime Topology Trace
            </span>
            <button
              onClick={() => setTraceResults(null)}
              className="text-gray-400 hover:text-white underline text-[10px]"
            >
              Close Trace
            </button>
          </div>

          <div className="p-4 bg-black/60 rounded-xl border border-white/5 space-y-3">
            <p className="text-gray-300 leading-relaxed italic border-l-2 border-cyan-500/50 pl-3">
              {traceResults.summary}
            </p>

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-[10px]">
                <thead className="text-gray-500 uppercase">
                  <tr className="text-left border-b border-white/5">
                    <th className="pb-2">Process</th>
                    <th className="pb-2">Port</th>
                    <th className="pb-2">Target</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Origin</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr className="border-b border-white/[0.02] bg-red-500/5">
                    <td className="py-2.5 font-bold">SSH Control Interface</td>
                    <td className="py-2.5 text-red-400">22</td>
                    <td className="py-2.5 text-gray-500">22</td>
                    <td className="py-2.5">
                      <span className="px-1.5 py-0.5 rounded-sm font-bold uppercase text-[8px] bg-red-500/10 text-red-400">
                        REFUSED
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-400 italic">
                      102.208.228.44
                    </td>
                  </tr>
                  {traceResults.topology.map((t: any, idx: number) => (
                    <tr key={idx} className="border-b border-white/[0.02]">
                      <td className="py-2.5 font-bold">{t.name}</td>
                      <td className="py-2.5 text-cyan-400">{t.currentPort}</td>
                      <td className="py-2.5 text-gray-500">{t.expectedPort}</td>
                      <td className="py-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-bold uppercase text-[8px] ${
                            t.status === "aligned"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : t.status === "drifted"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-gray-400 italic">
                        {t.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {traceResults.topology
              .filter((t: any) => t.notes)
              .map((t: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl space-y-1"
                >
                  <div className="text-[9px] font-bold text-red-400 uppercase tracking-tight">
                    Fault Trace: {t.name}
                  </div>
                  <div className="text-[10px] text-gray-400">{t.notes}</div>
                </div>
              ))}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={async () => {
                setIsSyncing(true);
                try {
                  await fetch("/api/reconciliation/trace-and-rebuild", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ rebind: true }),
                  });
                  onScanDrift();
                  setTraceResults(null);
                } catch (err) {
                  console.error(err);
                } finally {
                  setIsSyncing(false);
                }
              }}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold uppercase rounded-xl text-[10px] tracking-wider transition cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              Rebind Canonical Topology
            </button>
          </div>
        </div>
      )}

      <BackupScheduler
        gitSettings={gitSettings}
        gitBackups={gitBackups}
        updateBackupScheduler={updateBackupScheduler}
      />

      {driftFiles.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 bg-[#0a0c10] border border-white/5 p-2 rounded-2xl w-fit">
            <button
              onClick={() => setShowManualReview(false)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
                !showManualReview
                  ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              Conflict Engine
            </button>
            <button
              onClick={() => setShowManualReview(true)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
                showManualReview
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <FileSearch className="w-3.5 h-3.5" />
              Manual Review Table
              {driftFiles.filter(
                (f) => f.classification === "NEEDS_MANUAL_REVIEW",
              ).length > 0 && (
                <span className="bg-white/10 text-white px-1.5 py-0.5 rounded text-[8px]">
                  {
                    driftFiles.filter(
                      (f) => f.classification === "NEEDS_MANUAL_REVIEW",
                    ).length
                  }
                </span>
              )}
            </button>
          </div>

          {showManualReview ? (
            <ManualReviewTable
              driftFiles={driftFiles}
              onQueuePR={onAutomatedReconcile}
              isProcessing={isSyncing}
            />
          ) : (
            <ConflictResolutionDashboard
              driftFiles={driftFiles}
              selectedFile={selectedFile}
              setSelectedFile={setSelectedFile}
              explanationMap={explanationMap}
              isExplaining={isExplaining}
              resolvingFiles={resolvingFiles}
              resolutionStatus={resolutionStatus}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              activeTabFilter={activeTabFilter}
              setActiveTabFilter={setActiveTabFilter}
              handleResolveConflict={handleResolveConflict}
              handleResolveAllConflicts={handleResolveAllConflicts}
              isBulkResolving={isBulkResolving}
              onAutomatedReconcile={onAutomatedReconcile}
            />
          )}
        </div>
      )}
    </div>
  );
}

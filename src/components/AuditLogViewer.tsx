import React, { useState, useMemo } from "react";
import {
  FileText,
  Search,
  ListFilter,
  Users,
  ShieldAlert,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Eye,
  RefreshCw,
  Download,
  HelpCircle,
  Info,
  Calendar,
  Terminal,
  Code,
  HardDrive,
  AlertTriangle,
  UserCheck,
  BookOpen,
} from "lucide-react";
import { VPSState, UserProfile, AuditLog } from "../types";

interface AuditLogViewerProps {
  state: VPSState;
  user: UserProfile | null;
  nonTechMode: boolean;
  onRefreshState?: () => void;
}

export default function AuditLogViewer({
  state,
  user,
  nonTechMode,
  onRefreshState,
}: AuditLogViewerProps) {
  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("all");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("all");

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Selected Log for detail drawer modal
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // Active simulated refreshing status
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Define RBAC policies & visibility rules based on active user role
  const rbacPolicy = useMemo(() => {
    const role = user?.role || "Guest";
    switch (role) {
      case "Owner":
      case "Superadmin":
        return {
          clearanceLevel: "L-5 Absolute Master",
          canViewSsh: true,
          canViewSkills: true,
          canViewDeploys: true,
          visibleScope:
            "All System-wide Events, Operations, SSH commands, Skill mutations, and raw Infrastructure telemetry.",
          description:
            "Owner clearance grants unlimited read/write audit ledger reviews.",
        };
      case "Admin":
        return {
          clearanceLevel: "L-4 Administrator",
          canViewSsh: true,
          canViewSkills: true,
          canViewDeploys: true,
          visibleScope:
            "All System-wide Events, Operations, SSH commands, Skill mutations, and raw Infrastructure telemetry.",
          description:
            "Administrative clearance grants complete read access across all ledger vectors.",
        };
      case "Operator":
        return {
          clearanceLevel: "L-3 Operator Control",
          canViewSsh: true,
          canViewSkills: true,
          canViewDeploys: false, // Restricted de-scoping for raw bare-metal root deploys
          visibleScope:
            "Operations telemetry, SSH/SFTP scripts, Swarm Optimization, and Core configuration change logs.",
          description:
            "Operator level restricts access to low-level OS System Core Deployment files for structural security.",
        };
      case "Developer":
        return {
          clearanceLevel: "L-2 Swarm Contributor",
          canViewSsh: false, // Blocked shell terminal monitoring for security!
          canViewSkills: true,
          canViewDeploys: false,
          visibleScope:
            "Skill Proposals, Swarm optimization configurations, Code re-writes, and Git repository telemetry records.",
          description:
            "Developer level conceals raw SSH command inputs and bare-metal container logs to avoid credential leaks.",
        };
      case "Viewer":
      default:
        return {
          clearanceLevel: "L-1 Basic Read-Only",
          canViewSsh: false,
          canViewSkills: false,
          canViewDeploys: false,
          visibleScope:
            "High-level General system actions, Public state reviews, and anonymous health outputs.",
          description:
            "Strict read-only limits. Gated details (SSH command contents, file paths, raw tokens) are redacted.",
        };
    }
  }, [user]);

  // Apply RBAC filters & searches on dataset
  const filteredLogs = useMemo(() => {
    if (!state.auditLogs) return [];

    let temp = [...state.auditLogs];

    // 1. Enforce RBAC filtering (Hide SSH or deployment entries if unauthorized)
    temp = temp.filter((log) => {
      const action = log.action || "";
      const isSshLog =
        action.includes("SSH") ||
        action.includes("SFTP") ||
        action.includes("Command");
      const isDeployLog =
        action.includes("OS Core") || action.includes("System Rollback");

      if (isSshLog && !rbacPolicy.canViewSsh) {
        return false;
      }
      if (isDeployLog && !rbacPolicy.canViewDeploys) {
        return false;
      }
      return true;
    });

    // 2. Search Term Filter (checks user, email, action list, or details description)
    if (searchTerm.trim()) {
      const s = searchTerm.toLowerCase();
      temp = temp.filter(
        (log) =>
          (log.action || "").toLowerCase().includes(s) ||
          (log.details || "").toLowerCase().includes(s) ||
          (log.userEmail || "").toLowerCase().includes(s) ||
          (log.userRole || "").toLowerCase().includes(s),
      );
    }

    // 3. User Role Categorization Dropdown filter
    if (selectedRoleFilter !== "all") {
      temp = temp.filter(
        (log) =>
          log.userRole.toLowerCase() === selectedRoleFilter.toLowerCase(),
      );
    }

    // 4. Action Type Categorization logic
    if (selectedTypeFilter !== "all") {
      temp = temp.filter((log) => {
        const action = (log.action || "").toLowerCase();
        switch (selectedTypeFilter) {
          case "ssh":
            return (
              action.includes("ssh") ||
              action.includes("sftp") ||
              action.includes("command") ||
              action.includes("blocked")
            );
          case "skills":
            return action.includes("skill") || action.includes("swarm");
          case "deploys":
            return (
              action.includes("deployment") ||
              action.includes("rollback") ||
              action.includes("core")
            );
          case "services":
            return action.includes("service") || action.includes("reboot");
          case "git":
            return (
              action.includes("git") ||
              action.includes("replication") ||
              action.includes("diff") ||
              action.includes("drift")
            );
          default:
            return true;
        }
      });
    }

    return temp;
  }, [
    state.auditLogs,
    searchTerm,
    selectedRoleFilter,
    selectedTypeFilter,
    rbacPolicy,
  ]);

  // Paginated Slicing
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(start, start + itemsPerPage);
  }, [filteredLogs, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / itemsPerPage));

  // Reset page index if filters modify count below threshold
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedRoleFilter, selectedTypeFilter, itemsPerPage]);

  const simulatedScan = () => {
    setIsRefreshing(true);
    if (onRefreshState) {
      onRefreshState();
    }
    setTimeout(() => {
      setIsRefreshing(false);
    }, 900);
  };

  // Convert logs count into beautiful, readable percentages
  const distributionStats = useMemo(() => {
    const raw = state.auditLogs || [];
    const counts = {
      total: raw.length,
      ssh: 0,
      skills: 0,
      deploys: 0,
      sync: 0,
      other: 0,
    };
    raw.forEach((l) => {
      const act = (l.action || "").toLowerCase();
      if (
        act.includes("ssh") ||
        act.includes("terminal") ||
        act.includes("sftp")
      )
        counts.ssh++;
      else if (act.includes("skill") || act.includes("swarm")) counts.skills++;
      else if (act.includes("deploy") || act.includes("rollback"))
        counts.deploys++;
      else if (
        act.includes("git") ||
        act.includes("drift") ||
        act.includes("integrity")
      )
        counts.sync++;
      else counts.other++;
    });

    return counts;
  }, [state.auditLogs]);

  // Mapping readable plain english explanations for non-tech modal view
  const translateActionForNonTech = (actionType: string) => {
    const act = (actionType || "").toLowerCase();
    if (act.includes("ssh connection") || act.includes("terminal")) {
      return {
        title: "💻 VPS Command Executed",
        friendlyExplanation:
          "Someone sent a secure command line instruction to the underlying cloud computer hosting your AI. Examples include asking the system to report free disk space or RAM usage.",
        whyItMatters:
          "Direct console instructions allow developers to keep the servers healthy. Commands are heavily audited to make sure nothing dangerous is run.",
      };
    }
    if (act.includes("blocked")) {
      return {
        title: "🛡️ Cyber safety Guardrail Blocked",
        friendlyExplanation:
          "An automated safety rule stepped in and prevented a dangerous command from running on the cloud system.",
        whyItMatters:
          "This prevents humans or automated processes from accidentally breaking core systems or deleting essential files.",
      };
    }
    if (act.includes("deployment") || act.includes("rollback")) {
      return {
        title: "🚀 App System Code Release",
        friendlyExplanation:
          "A new version of the system code was uploaded and turned on, or a previous working build was restored.",
        whyItMatters:
          "This updates the apps with new features, visual layouts, or bug fixes. It acts as an automated restore point if an issue is detected.",
      };
    }
    if (act.includes("skill") || act.includes("swarm")) {
      return {
        title: "🧠 AI Neural Skill Updated",
        friendlyExplanation:
          "A behavioral rule, prompt template, or software routine used by your AI Twins was adjusted or proposed.",
        whyItMatters:
          "This directly shapes what your AI knows and how it acts—like teaching a teammate how to write a better marketing email, then deploying that knowledge.",
      };
    }
    if (act.includes("sftp")) {
      return {
        title: "📁 File System Transfer",
        friendlyExplanation:
          "A file was wrote, changed, or viewed on the remote cloud storage area over an encrypted network connection.",
        whyItMatters:
          "Allows keeping configurations, data sheets, and AI logs aligned correctly with safe tracking backups.",
      };
    }
    return {
      title: "⚙️ System Configuration Sync",
      friendlyExplanation:
        "The server adjusted low-level values, such as update intervals for back-up routines or alarm warning limits.",
      whyItMatters:
        "Keeps performance balances optimized automatically behind the scenes so the system is stable and cost effective.",
    };
  };

  return (
    <div className="space-y-6" id="audit-log-viewer-ledger-base">
      {/* 1. Header & Quick Interactive Panel */}
      <div
        className="bg-[#0a0c10] border border-cyan-555/15 rounded-2xl p-6 relative overflow-hidden"
        id="audit-header-banner"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-cyan-400 font-extrabold tracking-widest uppercase bg-cyan-950/45 px-2 py-0.5 rounded border border-cyan-800/10">
              IMMUTABLE AUDIT CHRONICLE
            </span>
            <h2 className="text-xl font-bold text-white font-sans flex items-center gap-2 mt-1">
              <FileText className="w-5 h-5 text-cyan-405" />
              RBAC Operating Audit Ledger & Session Logs
            </h2>
            <p className="text-xs text-gray-405 max-w-3xl leading-relaxed">
              {nonTechMode
                ? "This secure, un-editable register monitors all system actions performed by moderators or background processes. Ensure accountability, inspect detailed error reports, and explore simplified explainers."
                : "Cryptographically recorded state changes, container commands, and skill mutations. Real-time RBAC filters govern detail clearance ratios to maintain code confidentiality."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={simulatedScan}
              disabled={isRefreshing}
              className="p-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition select-none shrink-0"
              title="Force rescan and retrieve current state ledger logs"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Synchronizing..." : "Rescan Logs"}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Interactive Role-Based Security Clearance Dashboard Card */}
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        id="rbac-clearance-display"
      >
        {/* Clearance Card 1: Clearance Badge */}
        <div className="bg-[#0c0d12] border border-white/10 rounded-2xl p-4 flex items-center gap-4">
          <div
            className={`p-3 rounded-2xl bg-black/40 border ${
              user?.role === "Owner" || user?.role === "Superadmin" || user?.role === "Admin"
                ? "border-yellow-500/40 text-yellow-500"
                : user?.role === "Operator"
                  ? "border-cyan-500/30 text-cyan-400"
                  : user?.role === "Developer"
                    ? "border-purple-500/30 text-purple-400"
                    : "border-gray-500/20 text-gray-400"
            }`}
          >
            {user?.role === "Owner" || user?.role === "Superadmin" || user?.role === "Admin" ? (
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            ) : (
              <UserCheck className="w-6 h-6" />
            )}
          </div>
          <div>
            <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-wider font-extrabold">
              Active Role Checkpoint
            </span>
            <strong className="text-white font-sans text-sm ml-0.5 block">
              {user?.name || "Anonymous User"}
            </strong>
            <span className="text-[10px] font-mono text-cyan-400 mt-0.5 block font-bold">
              {rbacPolicy.clearanceLevel}
            </span>
          </div>
        </div>

        {/* Clearance Card 2: Visibility Limit Box */}
        <div className="bg-[#0b0c10] border border-white/10 rounded-2xl p-4 flex flex-col justify-center col-span-2">
          <div className="flex items-start gap-3">
            <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-[9px] font-mono text-cyan-405 block uppercase tracking-widest font-extrabold">
                Authorized Visibility Boundaries
              </span>
              <p className="text-xs text-gray-300 font-sans mt-1 leading-normal">
                {nonTechMode
                  ? `Your logged-in profile grants view access to: ${rbacPolicy.visibleScope}`
                  : rbacPolicy.visibleScope}
              </p>
              <p className="text-[10px] text-gray-500 italic mt-1 font-mono">
                * {rbacPolicy.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Action Filter Bar Controls */}
      <div
        className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5"
        id="log-search-and-filter-card"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          {/* Action search bar */}
          <div className="sm:col-span-5 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search Action names, email addresses, detail logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-505 font-sans focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* User Role filter */}
          <div className="sm:col-span-3 relative">
            <select
              value={selectedRoleFilter}
              onChange={(e) => setSelectedRoleFilter(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-sans focus:outline-none focus:border-cyan-500"
            >
              <option value="all">📁 All User Roles</option>
              <option value="superadmin">👑 Superadmin</option>
              <option value="owner">👑 Owner</option>
              <option value="admin">🔒 Admin</option>
              <option value="operator">⚡ Operator</option>
              <option value="developer">🧠 Developer</option>
              <option value="system monitor">🤖 System Automations</option>
              <option value="security auditor">🛡️ Security Auditor</option>
              <option value="sync engine">🌐 Sync Eng</option>
            </select>
          </div>

          {/* Action category filter */}
          <div className="sm:col-span-4 relative">
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-sans focus:outline-none focus:border-cyan-550"
            >
              <option value="all">🎯 All Event Categories</option>
              <option value="ssh">💻 Console & SSH Terminal Actions</option>
              <option value="skills">🧠 Skill & Swarm Mutations</option>
              <option value="deploys">🚀 OS Core Deployments</option>
              <option value="services">⚙️ VPS Service State Toggles</option>
              <option value="git">📂 Git Replication & File Drift</option>
            </select>
          </div>
        </div>

        {/* Metric counts horizontal capsules */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/[0.05] text-[10px] font-mono text-gray-400">
          <span className="bg-white/5 border border-white/5 px-2.5 py-0.5 rounded-full">
            Total Available logs:{" "}
            <strong className="text-white font-mono">
              {distributionStats.total}
            </strong>
          </span>
          <span className="bg-cyan-500/5 border border-cyan-500/10 px-2.5 py-0.5 rounded-full text-cyan-400">
            SSH/SFTP:{" "}
            <strong className="text-white font-mono">
              {distributionStats.ssh}
            </strong>
          </span>
          <span className="bg-purple-500/5 border border-purple-500/10 px-2.5 py-0.5 rounded-full text-purple-400">
            Skills/AI:{" "}
            <strong className="text-white font-mono">
              {distributionStats.skills}
            </strong>
          </span>
          <span className="bg-yellow-500/5 border border-yellow-500/10 px-2.5 py-0.5 rounded-full text-yellow-500">
            Deployments:{" "}
            <strong className="text-white font-mono">
              {distributionStats.deploys}
            </strong>
          </span>
          <span className="bg-emerald-500/5 border border-emerald-500/10 px-2.5 py-0.5 rounded-full text-emerald-400">
            Git Replications/Drift:{" "}
            <strong className="text-white font-mono">
              {distributionStats.sync}
            </strong>
          </span>
        </div>
      </div>

      {/* 4. Paginated Logs Data Table Grid Layout */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#0c0d12] text-[10px] font-mono text-gray-500 uppercase tracking-wider font-extrabold select-none">
                <th className="p-3.5 pl-6">Timestamp / Index</th>
                <th className="p-3.5">Trigger Entity / Email</th>
                <th className="p-3.5">Role Priv</th>
                <th className="p-3.5">System Action</th>
                <th className="p-3.5">Transaction Detail Description</th>
                <th className="p-3.5 text-center pr-6">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-sans">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-16 text-gray-500 italic font-sans"
                  >
                    No matching ledger audit actions found matching your filters
                    & search parameters.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => {
                  const action = (log.action || "").toLowerCase();
                  const isBlocked = action.includes("blocked");
                  const isSsh =
                    action.includes("ssh") || action.includes("terminal");
                  const isSkill =
                    action.includes("skill") || action.includes("swarm");
                  const isDeploy =
                    action.includes("deployment") ||
                    action.includes("rollback");

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                      onClick={() => setSelectedLog(log)}
                    >
                      <td className="p-3.5 pl-4 font-mono text-gray-500 font-medium whitespace-nowrap">
                        <div className="flex items-center gap-1.5 pl-2">
                          <Calendar className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                          <span>
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 font-mono text-gray-300 font-semibold max-w-[170px] truncate">
                        {log.userEmail}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${
                            log.userRole === "Owner" || log.userRole === "Superadmin" || log.userRole === "Admin"
                              ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                              : log.userRole === "Operator"
                                ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                                : log.userRole === "Developer"
                                  ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                                  : "bg-gray-500/10 text-gray-400 border-white/5"
                          }`}
                        >
                          {log.userRole}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-white whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {isBlocked && (
                            <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          )}
                          {isSsh && (
                            <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          )}
                          {isSkill && (
                            <Code className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          )}
                          {isDeploy && (
                            <HardDrive className="w-3.5 h-3.5 text-yellow-405 shrink-0" />
                          )}
                          <span>{log.action}</span>
                        </div>
                      </td>
                      <td className="p-3.5 text-gray-450 italic max-w-[340px] truncate text-[11px] group-hover:text-gray-200 transition-colors">
                        "{log.details}"
                      </td>
                      <td
                        className="p-3.5 text-center pr-6 text-gray-600 group-hover:text-cyan-400 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="p-1.5 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition"
                          title="Open detailed inspector screen"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination Controls bar */}
        <div className="bg-[#0b0d13] px-6 py-4 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs select-none">
          <div className="flex items-center gap-4">
            <span className="text-gray-500 font-sans">
              Showing logs{" "}
              <strong className="text-white">
                {(currentPage - 1) * itemsPerPage + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-white">
                {Math.min(filteredLogs.length, currentPage * itemsPerPage)}
              </strong>{" "}
              of <strong className="text-white">{filteredLogs.length}</strong>{" "}
              matching entries
            </span>
            <div className="flex items-center gap-1.5 bg-[#050608] px-2 py-1 rounded-lg border border-white/5">
              <span className="text-[10px] text-gray-500 font-mono">
                Row Density:
              </span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(parseInt(e.target.value))}
                className="bg-transparent text-white font-mono text-[10px] focus:outline-none cursor-pointer"
              >
                <option value="5">5 rows</option>
                <option value="10">10 rows</option>
                <option value="20">20 rows</option>
                <option value="50">50 rows</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg disabled:opacity-30 transition flex items-center gap-1 text-[11px] font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                const isSelected = pageNum === currentPage;
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold transition ${
                      isSelected
                        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg disabled:opacity-30 transition flex items-center gap-1 text-[11px] font-semibold"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 5. Custom Simulated Export Option panel */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Export Audit Logs
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            Generate a CSV or encrypted secure JSON report representing the
            current search selection parameters.
          </p>
        </div>
        <button
          onClick={() => {
            alert(
              "Simulated Secure Export Triggered:\nPreparing certified file 'singularity_session_audit_export.csv' with cryptographical SHA256 signatures check.",
            );
          }}
          className="bg-white/5 hover:bg-white/10 text-white font-sans text-xs font-bold px-4 py-2.5 rounded-xl border border-white/10 transition flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-cyan-400" /> Export Certified CSV
          (Simulation)
        </button>
      </div>

      {/* 6. LOG INSPECTOR DETAIL DRAWER MODAL SCREEN */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all animate-fade-in">
          <div className="bg-[#0c0d12] border border-cyan-550/20 max-w-lg w-full rounded-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>

            {/* Modal Header */}
            <div className="border-b border-white/10 p-5 bg-white/[0.02]">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[9px] font-mono text-cyan-400 font-extrabold uppercase tracking-widest bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/20">
                  Detailed specifications card
                </span>
                <span className="text-[10px] font-mono text-gray-500">
                  {selectedLog.id}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-white font-sans">
                Ledger Log Inspector Reference
              </h3>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs font-sans">
              {/* Detailed Values block */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/45 p-3 rounded-xl border border-white/5">
                  <span className="text-[9px] font-mono text-gray-550 block uppercase tracking-wide font-extrabold mb-0.5">
                    Operational Action
                  </span>
                  <strong className="text-white text-xs font-semibold">
                    {selectedLog.action}
                  </strong>
                </div>
                <div className="bg-black/45 p-3 rounded-xl border border-white/5">
                  <span className="text-[9px] font-mono text-gray-550 block uppercase tracking-wide font-extrabold mb-0.5">
                    Role Authorization
                  </span>
                  <strong className="text-cyan-400 text-xs font-mono font-bold">
                    {selectedLog.userRole}
                  </strong>
                </div>
                <div className="bg-black/45 p-3 rounded-xl border border-white/5">
                  <span className="text-[9px] font-mono text-gray-550 block uppercase tracking-wide font-extrabold mb-0.5">
                    Trigger Operator
                  </span>
                  <strong className="text-white text-xs font-mono">
                    {selectedLog.userEmail}
                  </strong>
                </div>
                <div className="bg-black/45 p-3 rounded-xl border border-white/5">
                  <span className="text-[9px] font-mono text-gray-550 block uppercase tracking-wide font-extrabold mb-0.5">
                    System timestamp
                  </span>
                  <strong className="text-gray-400 text-xs font-mono">
                    {selectedLog.timestamp
                      ? new Date(selectedLog.timestamp).toLocaleString()
                      : "N/A"}
                  </strong>
                </div>
              </div>

              {/* Exact Event String */}
              <div className="bg-black/60 p-4 rounded-xl border border-white/5">
                <span className="text-[9px] font-mono text-yellow-500 block uppercase tracking-wide font-extrabold mb-1 flex items-center gap-1 font-sans">
                  📝 Event message detail payload
                </span>
                <p className="text-gray-200 mt-1 leading-normal italic text-[11px] font-mono font-medium">
                  "{selectedLog.details}"
                </p>
              </div>

              {/* User friendly Translation for Non-Tech Mode */}
              {translateActionForNonTech(selectedLog.action) && (
                <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/30">
                  <div className="flex gap-2 items-center mb-1.5">
                    <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-[10px] uppercase font-mono text-cyan-400 tracking-wider font-bold">
                      {translateActionForNonTech(selectedLog.action).title}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 leading-normal font-sans">
                    <strong>What this means:</strong>{" "}
                    {
                      translateActionForNonTech(selectedLog.action)
                        .friendlyExplanation
                    }
                  </p>
                  <p className="text-[11px] text-gray-450 leading-normal font-sans mt-2 border-t border-white/5 pt-2">
                    <strong>Why it matters:</strong>{" "}
                    {translateActionForNonTech(selectedLog.action).whyItMatters}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-white/10 p-4 bg-white/[0.01] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-gradient-to-r from-red-650/80 to-amber-650/80 hover:from-red-500 hover:to-amber-500 text-white font-sans text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import {
  Shield,
  Key,
  FileText,
  UserPlus,
  LogOut,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";
import { UserProfile, AuditLog } from "../types";

interface GovernanceSecurityProps {
  user: UserProfile | null;
  onLogin: (profile: UserProfile) => void;
  onLogout: () => void;
  auditLogs: AuditLog[];
}

export const PRESET_USERS: UserProfile[] = [
  {
    id: "user-1",
    email: "ryanpcowan@gmail.com",
    name: "Ryan Cowan",
    role: "Superadmin",
    avatarUrl:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80",
  },
  {
    id: "user-2",
    email: "operator_swarm@bridge.ai",
    name: "Alex Devops",
    role: "Operator",
    avatarUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=80&h=80&q=80",
  },
  {
    id: "user-3",
    email: "dev_contrib@bridge.ai",
    name: "Sarah Miller",
    role: "Developer",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80",
  },
  {
    id: "user-4",
    email: "auditor@sec.compliance",
    name: "Marcus Aurelius",
    role: "Viewer",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80",
  },
];

export default function GovernanceSecurity({
  user,
  onLogin,
  onLogout,
  auditLogs,
}: GovernanceSecurityProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showConfigGuide, setShowConfigGuide] = useState(false);

  const filteredLogs = auditLogs.filter(
    (log) =>
      (log.action || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.details || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.userEmail || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-4 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-700"
      id="gov-sec-comp"
    >
      {/* Identity Vector */}
      <div className="lg:col-span-3 bg-black/40 border border-white/10 rounded-2xl p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover:opacity-[0.06] transition-opacity">
          <Key className="w-48 h-48 text-cyan-400" />
        </div>

        <div className="flex items-center justify-between mb-6 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="space-y-0.5">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">
                Identity Orchestration
              </h3>
              <p className="text-[9px] text-gray-500 uppercase font-mono">
                Vector: Google OAuth 2.0
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowConfigGuide(!showConfigGuide)}
            className="text-[9px] font-bold uppercase tracking-widest text-cyan-400 hover:text-white bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 hover:border-cyan-500/20 transition cursor-pointer"
          >
            Config Guide
          </button>
        </div>

        {showConfigGuide && (
          <div className="mb-6 p-4 bg-cyan-950/20 border border-cyan-500/20 rounded-xl text-[10px] leading-relaxed text-cyan-300 font-mono">
            <pre className="p-3 bg-black/60 border border-white/5 rounded-lg overflow-x-auto">
              {`GOOGLE_CLIENT_ID="106294382834-xyz.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-secretkeyexample"
JWT_SECRET_PRIMARY="vps-hemisync-jwt-token-boundary-authKey"`}
            </pre>
          </div>
        )}

        {user ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white/[0.02] p-3.5 rounded-xl border border-white/5 gap-4">
              <div className="flex items-center gap-3">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-10 h-10 rounded-xl border border-cyan-500/30 object-cover shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-bold text-xs">
                    {user.name?.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-white text-xs tracking-tight">
                    {user.name}
                  </h4>
                  <span className="text-[10px] text-gray-500 font-mono">
                    {user.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="px-2.5 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-[9px] font-bold uppercase tracking-widest">
                  {user.role}
                </div>
                <button
                  onClick={onLogout}
                  className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/10 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  label: "VPS Ops",
                  unlocked: ["Owner", "Admin", "Superadmin"].includes(user.role),
                },
                {
                  label: "Push & Deploy",
                  unlocked: ["Owner", "Admin", "Superadmin"].includes(user.role),
                },
                {
                  label: "Skill Registry",
                  unlocked: [
                    "Owner",
                    "Admin",
                    "Superadmin",
                    "Operator",
                    "Developer",
                  ].includes(user.role),
                },
                { label: "Telemetry", unlocked: true },
              ].map((capability, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border flex flex-col justify-between h-16 ${capability.unlocked ? "bg-white/[0.02] border-cyan-500/20" : "bg-black/20 border-white/5 opacity-50"}`}
                >
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                    {capability.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-1 h-1 rounded-full ${capability.unlocked ? "bg-cyan-500 shadow-[0_0_5px_#06b6d4]" : "bg-gray-700"}`}
                    ></div>
                    <span
                      className={`text-[8px] font-mono font-bold uppercase ${capability.unlocked ? "text-cyan-500" : "text-gray-700"}`}
                    >
                      {capability.unlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/5 space-y-3">
              <h4 className="text-[9px] font-bold uppercase tracking-widest text-cyan-400">
                Federated Portals
              </h4>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/login.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-4 py-2 rounded-lg border border-indigo-500/20 text-[10px] uppercase font-bold tracking-widest transition cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" />
                  Primary Login (go.ai-os.co.za)
                </a>
                <a
                  href="/auth-dashboard.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-lg border border-emerald-500/20 text-[10px] uppercase font-bold tracking-widest transition cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Auth Merkle (Secure)
                </a>
                <a
                  href="/auth-dashboard.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-4 py-2 rounded-lg border border-amber-500/20 text-[10px] uppercase font-bold tracking-widest transition cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Auth Dashboard
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white/[0.01] p-8 rounded-2xl border border-dashed border-white/10 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-amber-500/40 mx-auto animate-pulse" />
            <div className="space-y-1">
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-white">
                Auth Unseal Required
              </h4>
              <p className="text-[10px] text-gray-500 max-w-xs mx-auto uppercase font-mono">
                Initialize Google OAuth Handshake to access VPS credentials.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              {PRESET_USERS.map((preset) => (
                <button
                  key={preset.email}
                  onClick={() => onLogin(preset)}
                  className="flex items-center gap-2 bg-white/5 hover:bg-cyan-500/10 text-[9px] font-bold text-gray-400 px-3 py-1.5 rounded-lg border border-white/5 transition cursor-pointer uppercase tracking-widest"
                >
                  <img
                    src={preset.avatarUrl}
                    alt=""
                    className="w-3.5 h-3.5 rounded-full object-cover"
                  />
                  <span>{preset.role}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Governance Health */}
      <div className="bg-black/40 border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <h4 className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest font-bold">
              Safety Engine
            </h4>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">
              Active Guardrails
            </h3>
          </div>

          <div className="space-y-3 text-[10px] text-gray-500">
            {[
              "Git Flow Policy Enforcement",
              "KeyForge Signature Validation",
              "Digital Twin Competition Integrity",
              "Treasury Outflow Capping (ZA Only)",
            ].map((rule, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-500/40 shrink-0" />
                <span className="leading-tight">{rule}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">
              Compliance
            </span>
            <span className="text-[10px] font-mono font-bold text-white">
              99.8%
            </span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 w-[99.8%]"></div>
          </div>
        </div>
      </div>

      {/* Audit Ledger */}
      <div className="lg:col-span-4 bg-black/40 border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.01]">
          <div className="space-y-0.5">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-white">
              Forensic Audit Ledger
            </h3>
            <p className="text-[9px] text-gray-500 uppercase font-mono tracking-widest">
              Type: Immutable SHA256
            </p>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Filter log entries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-black/40 border border-white/10 text-gray-300 rounded-lg px-3 py-1.5 text-[10px] focus:ring-1 focus:ring-cyan-500 focus:outline-none font-mono w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[10px] font-mono">
            <thead className="bg-white/5 border-b border-white/5 text-gray-600 uppercase tracking-widest text-[9px] font-bold">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Entity</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Payload Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.slice(0, 12).map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-white/[0.01] transition-colors"
                >
                  <td className="px-5 py-3 text-gray-600">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="px-5 py-3 text-cyan-400 font-bold">
                    {(log.userEmail || "").split("@")[0] || "Unknown"}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[8px] font-bold border ${
                        log.userRole === "Owner"
                          ? "text-red-400 border-red-500/20 bg-red-500/10"
                          : "text-gray-500 border-white/5 bg-white/5"
                      }`}
                    >
                      {log.userRole}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-emerald-400">{log.action}</td>
                  <td className="px-5 py-3 text-gray-500 truncate max-w-[200px]">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

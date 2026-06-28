import React, { useState, useEffect } from 'react';
import { 
  Github, ShieldCheck, AlertTriangle, CheckCircle2, 
  ExternalLink, GitBranch, GitPullRequest, History, 
  RefreshCw, Lock, Terminal, Shield, Package
} from 'lucide-react';

interface Repo {
  name: string;
  owner: string;
  full_name: string;
  private: boolean;
}

interface RepoDetails {
  branches: string[];
  workflows: { name: string; state: string }[];
  deployments: { id: number; environment: string; createdAt: string }[];
}

interface GitHubLog {
  actor: string;
  action: string;
  repo: string;
  branch: string;
  timestamp: string;
  result: string;
}

export default function GitHubIntegration() {
  const [status, setStatus] = useState<{ connected: boolean; user?: string; message?: string }>({ connected: false });
  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);
  const [details, setDetails] = useState<RepoDetails | null>(null);
  const [auditLogs, setAuditLogs] = useState<GitHubLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagResult, setDiagResult] = useState<any>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/github/status');
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) {
        console.warn("GitHub status check failed or returned HTML");
        return;
      }
      const data = await res.json();
      setStatus(data);
      if (data.connected) fetchRepos();
    } catch (err) {
      console.error("Failed to fetch GitHub status", err);
    }
  };

  const fetchRepos = async () => {
    try {
      const res = await fetch('/api/github/repos');
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) return;
      const data = await res.json();
      if (data.repos) setRepos(data.repos);
    } catch (err) {
      console.error("Failed to fetch repos", err);
    }
  };

  const fetchRepoDetails = async (repo: Repo) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/github/repo/${repo.owner}/${repo.name}/details`);
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) return;
      const data = await res.json();
      setDetails(data);
      setSelectedRepo(repo);
    } catch (err) {
      console.error("Failed to fetch repo details", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch('/api/github/audit');
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) return;
      const data = await res.json();
      if (data.logs) setAuditLogs(data.logs);
    } catch (err) {
      console.error("Failed to fetch audit logs", err);
    }
  };

  const runDiagnostics = async () => {
    setDiagnosing(true);
    try {
      const res = await fetch('/api/github/diagnose', { method: 'POST' });
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) return;
      const data = await res.json();
      setDiagResult(data);
      fetchStatus();
      fetchAuditLogs();
    } catch (err) {
      console.error("Diagnostics failed", err);
    } finally {
      setDiagnosing(false);
    }
  };

  const performSafeAction = async (action: string, params: any) => {
    if (!selectedRepo) return;
    setLoading(true);
    try {
      const res = await fetch('/api/github/safe-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          owner: selectedRepo.owner,
          repo: selectedRepo.name,
          params
        })
      });
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) {
        alert("Action failed: Server returned invalid response");
        return;
      }
      const data = await res.json();
      if (data.success) {
        alert(`${action} successful!`);
        fetchAuditLogs();
        fetchRepoDetails(selectedRepo);
      } else {
        alert(`Action failed: ${data.error}`);
      }
    } catch (err) {
      console.error("Action error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchAuditLogs();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-700" id="github-integration-panel">
      {/* Connection Status & Diagnostics */}
      <div className="lg:col-span-4 bg-black/40 border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className={`p-2.5 rounded-xl ${status.connected ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
            <Github className={`w-5 h-5 ${status.connected ? 'text-emerald-400' : 'text-red-400'}`} />
          </div>
          <div className="space-y-0.5">
            <h2 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
              GitHub Bridge Console
              {status.connected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </h2>
            <p className="text-[9px] text-gray-500 font-mono uppercase tracking-widest">
              {status.connected 
                ? `AUTHENTICATED: ${status.user}` 
                : status.message || "INTEGRATION DISCONNECTED"}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={runDiagnostics}
            disabled={diagnosing}
            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[9px] font-bold uppercase tracking-widest text-white transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {diagnosing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />}
            Diagnostics
          </button>
          <button 
            onClick={fetchStatus}
            className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-500 hover:text-white transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {diagResult && (
        <div className={`lg:col-span-4 p-4 rounded-xl border font-mono text-[10px] ${diagResult.status === 'FAIL' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
          <div className="flex items-center gap-2 mb-1 font-bold uppercase tracking-widest">
            <Terminal className="w-3.5 h-3.5" />
            Diagnostic Output
          </div>
          <p className="leading-relaxed opacity-80">{diagResult.details || diagResult.error}</p>
        </div>
      )}

      {/* Repo Selector Sidebar */}
      <div className="lg:col-span-1 bg-black/40 border border-white/10 rounded-2xl p-5 h-full">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-5 flex items-center gap-2">
          <Package className="w-4 h-4" /> Repositories
        </h3>
        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {repos.map((repo) => (
            <button
              key={repo.full_name}
              onClick={() => fetchRepoDetails(repo)}
              className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer group ${
                selectedRepo?.full_name === repo.full_name 
                  ? 'bg-cyan-500/10 border-cyan-500/30' 
                  : 'bg-white/[0.02] border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[11px] font-bold text-white truncate group-hover:text-cyan-400 transition-colors">{repo.name}</span>
                {repo.private && <span className="text-[8px] bg-white/5 text-gray-600 px-1 py-0.5 rounded font-mono">PVT</span>}
              </div>
              <p className="text-[9px] text-gray-600 font-mono uppercase truncate">{repo.owner}</p>
            </button>
          ))}
          {repos.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-700 italic text-[10px] border border-dashed border-white/5 rounded-xl uppercase font-mono">
              Ledger Empty
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-3 space-y-5">
        {selectedRepo ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Repo Header & Core Intel */}
            <div className="md:col-span-3 bg-black/40 border border-white/10 rounded-2xl p-5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover:opacity-[0.06] transition-opacity">
                 <Lock className="w-32 h-32 text-white" />
              </div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white tracking-tight">{selectedRepo.name}</h3>
                  <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{selectedRepo.full_name}</p>
                </div>
                <a 
                  href={`https://github.com/${selectedRepo.full_name}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-500 hover:text-white transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 pt-4 border-t border-white/5">
                 <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold uppercase text-gray-600 tracking-widest block">Active Revisions</label>
                      <div className="flex flex-wrap gap-2">
                        {details?.branches.map(b => (
                          <span key={b} className="text-[9px] font-mono font-bold bg-white/[0.03] text-gray-400 px-2 py-1 rounded border border-white/5 flex items-center gap-1.5 uppercase">
                            <GitBranch className="w-3 h-3 text-cyan-400" /> {b}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-bold uppercase text-gray-600 tracking-widest block">Workflow Automations</label>
                      <div className="space-y-1.5">
                        {details?.workflows.map((w, i) => (
                          <div key={i} className="flex justify-between items-center bg-white/[0.01] border border-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-gray-500 font-mono truncate">{w.name}</span>
                            <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${w.state === 'active' ? 'text-emerald-400 bg-emerald-500/10' : 'text-gray-700 bg-white/5'}`}>
                              {w.state}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                 </div>

                 <div className="space-y-5">
                    <label className="text-[9px] font-bold uppercase text-gray-600 tracking-widest block">Secure Handshake Actions</label>
                    <div className="grid grid-cols-1 gap-2.5">
                      <button 
                        disabled={loading}
                        onClick={() => performSafeAction('create_backup_branch', { baseBranch: 'main' })}
                        className="w-full text-left p-3.5 rounded-xl bg-cyan-500/5 border border-cyan-500/10 hover:border-cyan-500/30 transition-all flex items-center gap-4 group cursor-pointer"
                      >
                         <div className="p-2 bg-cyan-500/10 rounded-lg group-hover:bg-cyan-500/20 transition-colors"><History className="w-3.5 h-3.5 text-cyan-400" /></div>
                         <div className="space-y-0.5">
                           <span className="text-[11px] font-bold text-white block uppercase tracking-tight">Create Backup</span>
                           <span className="text-[9px] text-gray-500 font-mono uppercase">Sync vps state</span>
                         </div>
                      </button>

                      <button 
                        disabled={loading}
                        onClick={() => {
                          const title = prompt("PR Title:", "fix(vps): reconcile codebase drift");
                          if (title) performSafeAction('create_pull_request', { title, head: 'backup/vps-state', base: 'main' });
                        }}
                        className="w-full text-left p-3.5 rounded-xl bg-purple-500/5 border border-purple-500/10 hover:border-purple-500/30 transition-all flex items-center gap-4 group cursor-pointer"
                      >
                         <div className="p-2 bg-purple-500/10 rounded-lg group-hover:bg-purple-500/20 transition-colors"><GitPullRequest className="w-3.5 h-3.5 text-purple-400" /></div>
                         <div className="space-y-0.5">
                           <span className="text-[11px] font-bold text-white block uppercase tracking-tight">Open PR</span>
                           <span className="text-[9px] text-gray-500 font-mono uppercase">Reconcile code</span>
                         </div>
                      </button>
                    </div>
                    
                    <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl flex items-start gap-3">
                       <AlertTriangle className="w-4 h-4 text-red-500/40 shrink-0 mt-0.5" />
                       <p className="text-[9px] text-red-400/60 font-mono leading-relaxed uppercase">
                         Forbidden: Force-Push / Destructive Ops Restricted by Policy.
                       </p>
                    </div>
                 </div>
              </div>
            </div>

            {/* Timeline & Audit Ledger */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-[9px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Integrity History
                </h3>
                <div className="space-y-2.5">
                  {details?.deployments.slice(0, 4).map(d => (
                    <div key={d.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between font-mono text-[9px]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-1 h-1 rounded-full bg-cyan-500 shadow-[0_0_5px_#06b6d4]"></div>
                        <span className="text-gray-400 uppercase font-bold">{d.environment}</span>
                      </div>
                      <span className="text-gray-600">{new Date(d.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-2 bg-black/40 border border-white/10 rounded-2xl overflow-hidden flex flex-col">
              <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.01]">
                <div className="space-y-0.5">
                  <h3 className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400" /> Bridge Audit Ledger
                  </h3>
                </div>
                <button 
                  onClick={fetchAuditLogs}
                  className="text-[9px] text-gray-600 hover:text-cyan-400 uppercase font-mono transition-colors"
                >
                  Refresh
                </button>
              </div>

              <div className="p-4 space-y-2 max-h-[360px] overflow-y-auto custom-scrollbar">
                {auditLogs.map((log, i) => (
                  <div key={i} className="p-2.5 bg-black/20 border border-white/5 rounded-xl flex items-center justify-between gap-4 font-mono text-[9px] group hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-3">
                       <span className="text-cyan-500 font-bold uppercase">{log.action}</span>
                       <span className="text-gray-600 truncate max-w-[120px]">{(log.repo || '').split('/')[1] || log.repo || 'Unknown'}</span>
                    </div>
                    <span className="text-gray-700">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-black/40 border border-white/10 rounded-2xl p-20 flex flex-col items-center justify-center text-center space-y-4 min-h-[500px]">
            <Github className="w-12 h-12 text-gray-800 animate-pulse" />
            <div className="space-y-1">
              <h3 className="text-[11px] font-bold text-white uppercase tracking-widest">Select Repository</h3>
              <p className="text-[10px] text-gray-600 max-w-[200px] mx-auto uppercase font-mono">Initialize integrity scan by selecting an indexed ledger.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

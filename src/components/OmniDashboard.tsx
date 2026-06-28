import React, { useState, useEffect } from "react";
import { Activity, Download, Layers, Flame, FileJson, Copy, Check, RefreshCw, AlertTriangle, Bell, Clock, Database, LineChart, Cpu } from "lucide-react";
import { motion } from "motion/react";

export default function OmniDashboard({ state, user }: any) {
  const [thermalMode, setThermalMode] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [batchStatus, setBatchStatus] = useState<"idle" | "running" | "success">("idle");
  const [showTimeoutPrompt, setShowTimeoutPrompt] = useState(false);
  const [convergenceStatus, setConvergenceStatus] = useState<"idle" | "running" | "success">("idle");
  const [backupStatus, setBackupStatus] = useState<"idle" | "running" | "success">("idle");
  
  // Simulate session timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTimeoutPrompt(true);
    }, 600000); // 10 minutes
    return () => clearTimeout(timer);
  }, []);

  const toggleThermal = () => {
    const newVal = !thermalMode;
    setThermalMode(newVal);
    if (newVal) {
      document.body.classList.add("theme-thermal");
    } else {
      document.body.classList.remove("theme-thermal");
    }
  };

  const handleExportLedger = () => {
    setIsExporting(true);
    setTimeout(() => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.governanceLedger || [], null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href",     dataStr);
      downloadAnchorNode.setAttribute("download", "ledger_export_" + Date.now() + ".json");
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      setIsExporting(false);
    }, 1500);
  };

  const runBatchOperations = () => {
    setBatchStatus("running");
    setTimeout(() => setBatchStatus("success"), 2500);
    setTimeout(() => setBatchStatus("idle"), 5000);
  };

  const runConvergence = () => {
    setConvergenceStatus("running");
    setTimeout(() => setConvergenceStatus("success"), 3000);
    setTimeout(() => setConvergenceStatus("idle"), 6000);
  };

  const runBackup = () => {
    setBackupStatus("running");
    setTimeout(() => setBackupStatus("success"), 2000);
    setTimeout(() => setBackupStatus("idle"), 5000);
  };

  // Generate heatmap data
  const heatmapData = Array.from({ length: 7 * 12 }).map(() => Math.floor(Math.random() * 10));

  // Generate trend data
  const trendData = Array.from({ length: 24 }).map(() => Math.floor(Math.random() * 100));

  return (
    <div className={`space-y-6 ${thermalMode ? 'thermal-active' : ''}`}>
      {/* Session Timeout Prompt */}
      {showTimeoutPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-[#050608] border border-amber-500/30 p-8 rounded-2xl max-w-md w-full shadow-[0_0_50px_rgba(245,158,11,0.1)] text-center">
            <Clock className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-widest">Session Timeout Warning</h3>
            <p className="text-gray-400 mb-6 font-mono text-sm">Your secure session is about to expire due to inactivity. Do you want to extend it?</p>
            <div className="flex gap-4">
              <button onClick={() => setShowTimeoutPrompt(false)} className="flex-1 py-3 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl font-bold uppercase tracking-widest text-sm hover:bg-amber-500/30 transition-all">Extend Session</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white tracking-widest uppercase flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" /> Omni Operations Center
        </h2>
        <div className="flex gap-3">
          <button
            onClick={toggleThermal}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${
              thermalMode 
              ? "bg-rose-500/20 text-rose-400 border border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.3)]" 
              : "bg-black/40 text-gray-400 border border-white/10 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Flame className="w-4 h-4" />
            Thermal Theme
          </button>
        </div>
      </div>

      {/* System Notifications / Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
          <div>
            <h4 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-1">High-Engine Fault Rate Detected</h4>
            <p className="text-xs text-amber-500/80 font-mono">Priority: MEDIUM. Predictive maintenance suggests inspecting computational cluster Beta-7 within 48 hours to prevent failure.</p>
          </div>
        </div>
        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4 flex items-start gap-4">
          <Bell className="w-6 h-6 text-cyan-500 shrink-0 mt-1" />
          <div>
            <h4 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-1">System Notifications Active</h4>
            <p className="text-xs text-cyan-500/80 font-mono">Omni-channel routing is active. 3 new policy updates await executive review in the governance ledger.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resource Monitor & Trends */}
        <div className="bg-black/40 border border-white/10 rounded-2xl p-6 lg:col-span-2 flex flex-col gap-8">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" /> Live Resource Monitor
              </h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "CPU THREADS", value: "48%", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
                { label: "RAM VOLATILE", value: "6.2 GB", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
                { label: "DISK IOPS", value: "1,245", color: "text-fuchsia-400", bg: "bg-fuchsia-500/10", border: "border-fuchsia-500/20" },
                { label: "NETWORK TRF", value: "850 Mbps", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" }
              ].map((stat, i) => (
                <div key={i} className={`p-4 rounded-xl border ${stat.border} ${stat.bg} flex flex-col gap-2`}>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{stat.label}</span>
                  <span className={`text-xl font-mono font-bold ${stat.color}`}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Activity Heat Map */}
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Activity Heat Map (30 Days)</h4>
              <div className="flex flex-wrap gap-1">
                {heatmapData.map((val, i) => {
                  let opacity = 0.1;
                  if (val > 2) opacity = 0.4;
                  if (val > 5) opacity = 0.7;
                  if (val > 8) opacity = 1;
                  
                  const thermalColor = thermalMode ? `rgba(244, 63, 94, ${opacity})` : `rgba(16, 185, 129, ${opacity})`;
                  
                  return (
                    <div 
                      key={i} 
                      className="w-3 h-3 rounded-[2px]" 
                      style={{ backgroundColor: thermalColor }}
                      title={`Activity level: ${val}`}
                    />
                  )
                })}
              </div>
            </div>

            {/* Activity Trend Charts */}
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <LineChart className="w-4 h-4" /> Activity Trend (24h)
              </h4>
              <div className="h-24 flex items-end gap-1 pb-2 border-b border-white/5">
                {trendData.map((val, i) => (
                  <div 
                    key={i}
                    className="flex-1 bg-cyan-500/50 rounded-t-sm"
                    style={{ height: `${val}%` }}
                    title={`Value: ${val}`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-gray-500 font-mono">
                <span>-24h</span>
                <span>Now</span>
              </div>
            </div>
          </div>
          
          {/* Predictive Maintenance */}
          <div className="border-t border-white/5 pt-6 mt-2">
             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Cpu className="w-4 h-4" /> Predictive Maintenance Analysis
              </h4>
              <div className="bg-black/50 border border-white/5 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono text-gray-300">Cluster Alpha Integrity</span>
                  <span className="text-xs font-mono text-emerald-400">99.9% - Stable</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-4"><div className="bg-emerald-500 h-full w-[99.9%]" /></div>
                
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono text-gray-300">Cluster Beta Integrity</span>
                  <span className="text-xs font-mono text-amber-400">82.4% - Degrading</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-4"><div className="bg-amber-500 h-full w-[82.4%]" /></div>
                
                <p className="text-[10px] text-gray-500 font-mono">AI models predict a 15% probability of node failure in Cluster Beta within the next 7 days. Recommended action: rebalance load to Alpha.</p>
              </div>
          </div>
        </div>

        {/* Action Center */}
        <div className="space-y-4">
          <div className="bg-black/40 border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-3">Hemispheric Convergence Engine</h3>
            <p className="text-xs text-gray-400 mb-4 font-mono leading-relaxed">
              Aligns left-brain analytical processing with right-brain creative synthesis algorithms to resolve cognitive drift in prime agents.
            </p>
            <button
              onClick={runConvergence}
              disabled={convergenceStatus === "running"}
              className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                convergenceStatus === "running" 
                  ? "bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30 cursor-not-allowed" 
                  : convergenceStatus === "success"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30"
              }`}
            >
              {convergenceStatus === "running" ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Converging...</>
              ) : convergenceStatus === "success" ? (
                <><Check className="w-4 h-4" /> Convergence Complete</>
              ) : (
                <><Activity className="w-4 h-4" /> Trigger Convergence</>
              )}
            </button>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-3">Automated Backup</h3>
            <p className="text-xs text-gray-400 mb-4 font-mono leading-relaxed">
              Force an immediate encrypted snapshot of all node states, memory vectors, and treasury ledgers to off-site cold storage.
            </p>
            <button
              onClick={runBackup}
              disabled={backupStatus === "running"}
              className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                backupStatus === "running" 
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 cursor-not-allowed" 
                  : backupStatus === "success"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10"
              }`}
            >
              {backupStatus === "running" ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Snapshotting...</>
              ) : backupStatus === "success" ? (
                <><Check className="w-4 h-4" /> Backup Verified</>
              ) : (
                <><Database className="w-4 h-4" /> Run Manual Backup</>
              )}
            </button>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-3">Batch Operations</h3>
            <button
              onClick={runBatchOperations}
              disabled={batchStatus === "running"}
              className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                batchStatus === "running" 
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 cursor-not-allowed" 
                  : batchStatus === "success"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30"
              }`}
            >
              {batchStatus === "running" ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Processing Batch...</>
              ) : batchStatus === "success" ? (
                <><Check className="w-4 h-4" /> Batch Complete</>
              ) : (
                <><Layers className="w-4 h-4" /> Execute Global Batch</>
              )}
            </button>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-3">Export Ledger</h3>
            <button
              onClick={handleExportLedger}
              disabled={isExporting}
              className="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300"
            >
              {isExporting ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Exporting...</>
              ) : (
                <><Download className="w-4 h-4" /> Download Ledger JSON</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { ShieldAlert, Zap, Wand2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { signOut } from "firebase/auth";
import { auth } from "./utils/firebase";
import { useAppState } from "./hooks/useAppState";

// Layout components
import AppHeader from "./components/layout/AppHeader";
import Sidebar from "./components/layout/Sidebar";
import AppFooter from "./components/layout/AppFooter";

// Page components
import GlobalLogin from "./components/GlobalLogin.js";
import MetricsDashboard from "./components/MetricsDashboard.js";
import SovereignHealth from "./components/SovereignHealth.js";
import BootSequence from "./components/BootSequence";
import ControlPanel from "./components/ControlPanel.js";
import SkillsManagement from "./components/SkillsManagement.js";
import AICopilots from "./components/AICopilots.js";
import GovernanceSecurity from "./components/GovernanceSecurity.js";
import HemisyncStatus from "./components/HemisyncStatus.js";
import EconomyMap from "./components/EconomyMap.js";
import SshOperations from "./components/SshOperations.js";
import SovereignAuditLedger from "./components/SovereignAuditLedger.js";
import TreasuryDashboard from "./components/TreasuryDashboard.js";
import CodexActivator from "./components/CodexActivator.js";
import SingularityAIStudio from "./components/SingularityAIStudio.js";
import ExecutiveView from "./components/ExecutiveView.js";
import UnifiedSearch from "./components/UnifiedSearch.js";
import AgentOperations from "./components/AgentOperations.js";
import GalaxyIntegrationPanel from "./components/GalaxyIntegrationPanel.js";
import EvidenceExplorer from "./components/EvidenceExplorer.js";
import GitHubIntegration from "./components/GitHubIntegration.js";
import IntegrityAudit from "./components/IntegrityAudit.js";
import SovereignIdentityPanel from "./components/SovereignIdentityPanel.js";
import OmniDashboard from "./components/OmniDashboard.js";

export default function App() {
  const {
    state,
    activeTab,
    setActiveTab,
    activeCategory,
    setActiveCategory,
    user,
    setUser,
    loading,
    nonTechMode,
    setNonTechMode,
    iframeAuthNotice,
    autoRefresh,
    setAutoRefresh,
    autoRefreshInterval,
    fetchState,
    handleServiceControl,
    handleStartDeployment,
    handleRollback,
    handleSyncCodebase,
    handleScanDrift,
    handleAutomatedReconcile,
    handleSyncEnv,
    systemConfig,
    systemReadiness,
    diagnosticHistory,
    handleRunDiagnostic,
    handleConvergeIntelligence,
    governanceDiscovery,
    governanceLedger,
    integrityReport,
    economicAnchor,
    governedTreasury,
    runtimeSummary,
    runtimeAuthority,
    handleCreateSkill,
    handleUpdateSkill,
    handleDeleteSkill,
    handleAssignSkill,
    handleSendMessage,
  } = useAppState();

  const [booting, setBooting] = React.useState(true);

  if (loading || !state) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#050608] font-mono text-xs text-cyan-400 gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.6)]">
          <div className="w-6 h-6 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
        </div>
        <span className="text-gray-400 mt-2 animate-pulse font-semibold uppercase tracking-[0.2em]">
          Initializing Virtual Hemisync Core...
        </span>
      </div>
    );
  }

  if (!user) {
    return <GlobalLogin onLogin={setUser} />;
  }

  return (
    <div
      className="h-screen bg-[#050608] flex text-[#e0e6ed] overflow-hidden"
      id="applet-root-container"
    >
      <AnimatePresence>
        {booting && <BootSequence onComplete={() => setBooting(false)} />}
      </AnimatePresence>

      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        runtimeSummary={runtimeSummary}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {iframeAuthNotice && (
          <div className="bg-gradient-to-r from-amber-600/20 via-amber-500/10 to-amber-600/20 border-b border-amber-500/30 text-amber-300 px-6 py-2.5 text-[10px] text-center font-mono tracking-tight flex items-center justify-center gap-2 relative z-50">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
            <span>
              🔒 <strong>Sandbox Notice:</strong> Bare-metal VPS API
              reachability requires direct tab access. Use the arrow icon ➜
            </span>
          </div>
        )}

        <AppHeader
          user={user}
          nonTechMode={nonTechMode}
          setNonTechMode={setNonTechMode}
          setActiveTab={setActiveTab}
          autoRefresh={autoRefresh}
          setAutoRefresh={setAutoRefresh}
          autoRefreshInterval={autoRefreshInterval}
          readiness={state.readiness.consolidated}
        />

        <div className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.03),transparent_40%)]">
          <main className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
            {state.hemisync.syncStatus === "drift_detected" &&
              activeTab !== "hemisync" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl flex items-center justify-between text-xs font-mono shadow-lg shadow-amber-500/5"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4.5 h-4.5 text-amber-500 shrink-0" />
                    <span>
                      <strong>System Alert:</strong> Detected unauthorized code
                      drift on target bare-metal VPS.
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      disabled={state.hemisync.syncIntegrityScore === 100}
                      onClick={() => handleAutomatedReconcile(undefined, true)}
                      className="text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg border border-emerald-400/30 font-bold uppercase cursor-pointer transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                      <Wand2 className="w-3 h-3 group-hover:rotate-12 transition-transform" />
                      Auto Fix
                    </button>
                    <button
                      onClick={() => setActiveTab("hemisync")}
                      className="text-[10px] text-white hover:underline bg-amber-500/20 hover:bg-amber-500/30 px-3 py-1.5 rounded-lg border border-amber-500/30 font-bold uppercase cursor-pointer transition-all"
                    >
                      Investigate ➜
                    </button>
                  </div>
                </motion.div>
              )}

            {/* Tab display selectors */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {activeTab === "overview" && (
                <MetricsDashboard
                  state={state}
                  nonTechMode={nonTechMode}
                  onConvergeIntelligence={handleConvergeIntelligence}
                  economicAnchor={economicAnchor}
                  governedTreasury={governedTreasury}
                />
              )}

              {activeTab === "health" && (
                <SovereignHealth
                  readiness={systemReadiness}
                  history={diagnosticHistory}
                  governanceDiscovery={governanceDiscovery}
                  governanceLedger={governanceLedger}
                  integrityReport={integrityReport}
                  runtimeSummary={runtimeSummary}
                  onRunDiagnostic={handleRunDiagnostic}
                />
              )}

              {activeTab === "control" && (
                <ControlPanel
                  services={state.services}
                  deployments={state.deployments}
                  user={user}
                  onServiceControl={handleServiceControl}
                  onStartDeployment={handleStartDeployment}
                  onRollback={handleRollback}
                />
              )}

              {activeTab === "skills" && (
                <SkillsManagement
                  skills={state.skills}
                  agents={state.agents}
                  user={user}
                  onCreateSkill={handleCreateSkill}
                  onUpdateSkill={handleUpdateSkill}
                  onDeleteSkill={handleDeleteSkill}
                  onAssignSkill={handleAssignSkill}
                />
              )}

              {activeTab === "copilots" && (
                <AICopilots onSendMessage={handleSendMessage} />
              )}

              {activeTab === "omni" && (
                <OmniDashboard state={state} user={user} />
              )}

              {activeTab === "hemisync" && (
                <div className="space-y-6">
                  <GalaxyIntegrationPanel />
                  <HemisyncStatus
                    hemisync={state.hemisync}
                    driftFiles={state.driftFiles}
                    user={user}
                    systemConfig={systemConfig}
                    systemReadiness={systemReadiness}
                    runtimeAuthority={runtimeAuthority}
                    onSyncCodebase={handleSyncCodebase}
                    onScanDrift={handleScanDrift}
                    onAutomatedReconcile={handleAutomatedReconcile}
                    onSyncEnv={handleSyncEnv}
                  />
                </div>
              )}

              {activeTab === "governance" && (
                <GovernanceSecurity
                  user={user}
                  onLogin={setUser}
                  onLogout={async () => {
                    await signOut(auth);
                    setUser(null);
                  }}
                  auditLogs={state.auditLogs}
                />
              )}

              {activeTab === "treasury" && (
                <TreasuryDashboard nonTechMode={nonTechMode} />
              )}
              {activeTab === "economy" && (
                <EconomyMap state={state} nonTechMode={nonTechMode} />
              )}
              {activeTab === "ssh" && (
                <SshOperations user={user} nonTechMode={nonTechMode} />
              )}
              {activeTab === "audits" && <SovereignAuditLedger />}
              {activeTab === "integrity-audit" && (
                <IntegrityAudit state={state} fetchState={fetchState} />
              )}
              {activeTab === "ai-studio" && (
                <SingularityAIStudio
                  nonTechMode={nonTechMode}
                  vpsState={state}
                />
              )}
              {activeTab === "executive" && (
                <ExecutiveView nonTechMode={nonTechMode} />
              )}
              {activeTab === "search" && <UnifiedSearch vpsState={state} />}
              {activeTab === "evidence" && <EvidenceExplorer />}
              {activeTab === "agents" && <AgentOperations />}
              {activeTab === "identity-surface" && (
                <SovereignIdentityPanel
                  user={user}
                  state={state}
                  onSync={() => fetchState()}
                />
              )}
              {activeTab === "github" && <GitHubIntegration />}
              {activeTab === "codex" && (
                <CodexActivator nonTechMode={nonTechMode} />
              )}
            </div>
          </main>

          <div className="max-w-6xl mx-auto px-6 md:px-8 pb-8">
            <AppFooter />
          </div>
        </div>
      </div>
    </div>
  );
}

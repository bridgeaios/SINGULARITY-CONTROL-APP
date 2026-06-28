import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchJson } from '../utils/fetchHelper.js';
import TreasuryHeader from './treasury/TreasuryHeader';
import TreasuryOverview from './treasury/TreasuryOverview';
import PayoutPipeline from './treasury/PayoutPipeline';
import AuditLedger from './treasury/AuditLedger';
import { TreasuryDiscovery } from './TreasuryDiscovery';

interface TreasuryDashboardProps {
  nonTechMode: boolean;
}

interface AuditSummary {
  ok: boolean;
  integrity: string;
  db_matches_memory: boolean;
  root: string;
  leaf_count: number;
  depth: number;
  last_sync_at: string;
  last_event_at: string | null;
  leaf_delta_1h: number;
  leaf_delta_24h: number;
  leaf_delta_7d: number;
  growth_rate_per_hour: number;
  projected_next_window: number;
  trend: string;
  action_breakdown: Record<string, number>;
  scale: {
    local: number;
    current: number;
    future: number;
  };
}

interface GovernedTreasurySummary {
  treasuryStatus: string;
  stage2AState: string;
  runtimeHealth: string;
  withdrawalBlockState: string;
  settlementProgress: number;
  observedSettlementCount: number;
  governanceReadiness: number;
  providerStatus: string;
  driftQueueCounts: number;
  lastSyncTimestamp: string;
  balanceUsd: number;
  economicAnchor: string;
}

export default function TreasuryDashboard({ nonTechMode }: TreasuryDashboardProps) {
  // Nested Tab State for the Bento UI sections
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'payouts' | 'discovery' | 'audits'>('overview');
  
  // Data states
  const [summary, setSummary] = useState<any>(null);
  const [governedSummary, setGovernedSummary] = useState<GovernedTreasurySummary | null>(null);
  const [milestones, setMilestones] = useState<any>(null);
  const [settlements, setSettlements] = useState<any>(null);
  const [observer, setObserver] = useState<any>(null);
  const [allocations, setAllocations] = useState<any>(null);
  const [payoutRequests, setPayoutRequests] = useState<any>(null);
  const [destinations, setDestinations] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any>(null);
  const [governance, setGovernance] = useState<any>(null);
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load all dashboard sections from backend APIs
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [
          resSummary,
          resGovSum,
          resMilestones,
          resSettlements,
          resObserver,
          resAllocations,
          resPayoutRequests,
          resDestinations,
          resAudit,
          resGov,
          resDiag,
          resForecast
        ] = await Promise.all([
          fetchJson<any>('/api/treasury/summary'),
          fetchJson<GovernedTreasurySummary>('/api/treasury/governed-summary'),
          fetchJson<any>('/api/treasury/dashboard/milestones'),
          fetchJson<any>('/api/treasury/dashboard/settlements'),
          fetchJson<any>('/api/treasury/dashboard/observer'),
          fetchJson<any>('/api/treasury/dashboard/allocations'),
          fetchJson<any>('/api/treasury/dashboard/payout-requests'),
          fetchJson<any>('/api/treasury/dashboard/destinations'),
          fetchJson<any>('/api/treasury/dashboard/audit'),
          fetchJson<any>('/api/treasury/dashboard/governance'),
          fetchJson<any>('/api/treasury/payout-requests/diagnostics'),
          fetchJson<any>('/api/workspace/liquidity')
        ]);

        if (resSummary) {
          setSummary(resSummary);
        }
        if (resGovSum) {
          setGovernedSummary(resGovSum);
        }
        setMilestones(resMilestones?.milestones || null);
        setSettlements(resSettlements);
        setObserver(resObserver?.observerState || null);
        setAllocations(resAllocations?.allocations || null);
        setPayoutRequests(resPayoutRequests);
        setDestinations(resDestinations?.destinations || null);
        setAuditLogs(resAudit?.logs || null);
        setGovernance(resGov);
        setDiagnostics(resDiag);
        setForecast(resForecast?.forecast || null);
      } catch (err) {
        console.warn("Using client-side fallback treasury data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();

    // Automatic Background Sync every 30 seconds
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (loading && !summary) {
    return (
      <div className="flex flex-col items-center justify-center p-24 bg-[#0a0c10] border border-white/10 rounded-2xl gap-3">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
        <span className="text-xs font-mono font-bold tracking-wider text-cyan-500 uppercase">Synchronizing Cold-Ledger Bridge State...</span>
      </div>
    );
  }

  // Fallback structures if fetch failed
  const safeSummary = summary || { balanceUsd: 0, monthlyRevenue: 0, monthlyBurn: 0, activePayoutChannels: 0, flags: { real_money_mode: true, live_commerce_ready: true, withdrawals_enabled: false, safe_to_withdraw: false, payouts_require_manual_approval: true, treasury_sealed: true } };
  const safeMilestones = milestones || [];
  const safeSettlements = settlements?.settlements || [];
  const safeTotalSettled = settlements?.totalSettledSum || 0;
  const safeObserver = observer || { observationModeActive: true, settlementThreshold: 0, currentExpectedThreshold: 0, firstLiveSettlementAt: null, sourceGateway: "N/A" };
  const safeAllocations = allocations || { founderDrawPercent: 0, opsBufferPercent: 0, liquidityReservePercent: 0, activeAllocationList: [] };
  const safeFounderRequests = payoutRequests?.founderRequests || [];
  const safeOpsRequests = payoutRequests?.opsRequests || [];
  const safeDestinations = destinations || [];
  const safeAudits = auditLogs || [];
  const safeDiagChecks = diagnostics?.checks || [];

  return (
    <div className="grid grid-cols-1 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-700" id="treasury-dashboard-panel">
      {/* 1. MASTER HEADER & KPIS */}
      <TreasuryHeader 
        safeSummary={safeSummary} 
        governedSummary={governedSummary}
        handleRefresh={handleRefresh} 
      />

      {/* 2. SUB-TAB SELECTION */}
      <div className="flex items-center gap-2 bg-black/20 border border-white/10 p-1 rounded-2xl w-fit">
        {[
          { id: 'overview', label: 'Overview & Observer' },
          { id: 'payouts', label: 'Payout Pipeline' },
          { id: 'discovery', label: 'Discovery Queue' },
          { id: 'audits', label: 'Compliance Audit' }
        ].map((tab) => (
          <button 
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-900/20'
                : 'text-gray-500 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {nonTechMode && (
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 rounded-xl text-[10px] uppercase font-mono tracking-widest leading-relaxed">
          Friendly mode: Tracking "Digital Twin" treasury flow. verified sales observe PayFast settlements.
        </div>
      )}

      {/* 3. DYNAMIC SUB-VIEWS */}
      <div className="min-h-[600px] relative">
        <AnimatePresence mode="wait">
          {activeSubTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <TreasuryOverview 
                safeMilestones={safeMilestones}
                safeSettlements={safeSettlements}
                safeTotalSettled={safeTotalSettled}
                safeAllocations={safeAllocations}
                governedSummary={governedSummary}
                forecast={forecast}
              />
            </motion.div>
          )}

          {activeSubTab === 'payouts' && (
            <motion.div
              key="payouts"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <PayoutPipeline 
                safeFounderRequests={safeFounderRequests}
                safeOpsRequests={safeOpsRequests}
                handleExecutePayoutDryRun={() => {}} // READ-ONLY
                simulating={false}
                simulationResult={null}
                safeDestinations={safeDestinations}
                readOnly={true}
              />
            </motion.div>
          )}

          {activeSubTab === 'discovery' && (
            <motion.div
              key="discovery"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <TreasuryDiscovery />
            </motion.div>
          )}

          {activeSubTab === 'audits' && (
            <motion.div
              key="audits"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <AuditLedger 
                safeAudits={safeAudits}
                safeDiagChecks={safeDiagChecks}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

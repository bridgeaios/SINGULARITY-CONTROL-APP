import React, { useState, useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { fetchJson } from "../utils/fetchHelper.js";
import ExecutiveHeader from "./executive/ExecutiveHeader";
import StrategicScorecard from "./executive/StrategicScorecard";
import OperationalIndicators from "./executive/OperationalIndicators";
import ReadinessLedger from "./executive/ReadinessLedger";
import FunnelMovement from "./executive/FunnelMovement";
import RevenueInventory from "./executive/RevenueInventory";
import LiquidityForecast from "./executive/LiquidityForecast";
import FinancialObligations from "./executive/FinancialObligations";
import ConvergencePanel from "./executive/ConvergencePanel";
import AuroraOrchestrationGraph from "./executive/AuroraOrchestrationGraph";
import CRMIntelligence from "./executive/CRMIntelligence";
import AuditLedger from "./executive/AuditLedger";
import GovernedTreasury from "./executive/GovernedTreasury";
import CodexBranches from "./executive/CodexBranches";
import HemisyncDriftRegulator from "./executive/HemisyncDriftRegulator";
import AgentCivilService from "./executive/AgentCivilService";

interface ExecutiveViewProps {
  nonTechMode: boolean;
}

interface RevenueItem {
  name: string;
  status: string;
  health: number;
  lastRevenue: number;
  type: string;
}

interface FunnelData {
  visitors: number;
  leads: number;
  nurtured: number;
  closed: number;
}

interface ExecutiveState {
  scores: any;
  funnel: FunnelData;
  revenueInventory: RevenueItem[];
  financialObligations: any[];
  liquidityForecast: any;
}

interface ReadinessSnapshot {
  timestamp: string;
  score: number;
  hash: string;
  memo: string;
}

export default function ExecutiveView({ nonTechMode }: ExecutiveViewProps) {
  const [scores, setScores] = useState({
    consolidated: 0,
    platform: 0,
    aiStudio: 0,
    dashboard: 0,
    treasury: 0,
    hemisync: 0,
    knowledgeLayer: 0,
  });

  const [funnel, setFunnel] = useState<FunnelData>({
    visitors: 0,
    leads: 0,
    nurtured: 0,
    closed: 0,
  });

  const [revenueInventory, setRevenueInventory] = useState<RevenueItem[]>([]);
  const [obligations, setObligations] = useState<any[]>([]);
  const [forecast, setForecast] = useState<any>(null);

  const [history, setHistory] = useState<ReadinessSnapshot[]>([]);
  const [snapshotLoading, setSnapshotLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [data, histData] = await Promise.all([
        fetchJson<ExecutiveState>("/api/ai-studio/state"),
        fetchJson<any>("/api/readiness/history"),
      ]);

      if (data) {
        setScores(data.scores);
        if (data.funnel) setFunnel(data.funnel);
        if (data.revenueInventory) setRevenueInventory(data.revenueInventory);
        if (data.financialObligations)
          setObligations(data.financialObligations);
        if (data.liquidityForecast) setForecast(data.liquidityForecast);
      }

      if (histData) {
        setHistory(histData.history || []);
      }
    };
    fetchData();
  }, []);

  const handleRefresh = async () => {
    const data = await fetchJson<ExecutiveState>("/api/ai-studio/state");
    if (data) {
      setScores(data.scores);
      if (data.funnel) setFunnel(data.funnel);
      if (data.revenueInventory) setRevenueInventory(data.revenueInventory);
      if (data.financialObligations) setObligations(data.financialObligations);
      if (data.liquidityForecast) setForecast(data.liquidityForecast);
    }
  };

  const handleSnapshot = async () => {
    setSnapshotLoading(true);
    const data = await fetchJson<any>("/api/readiness/snap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        score: scores.consolidated,
        memo: `Founder manual snapshot at ${new Date().toLocaleString()}`,
      }),
    });

    if (data) {
      setHistory(data.history || []);
    }
    setSnapshotLoading(false);
  };

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-700"
      id="executive-view-component"
    >
      <div className="lg:col-span-12">
        <ExecutiveHeader
          handleSnapshot={handleSnapshot}
          snapshotLoading={snapshotLoading}
        />
      </div>

      <div className="lg:col-span-8 space-y-5">
        <CodexBranches />
        <HemisyncDriftRegulator />
        <AgentCivilService />
        <StrategicScorecard scores={scores} />
        <AuroraOrchestrationGraph />
        <ConvergencePanel />
        <CRMIntelligence />
        <AuditLedger />
        <GovernedTreasury />
        <FunnelMovement funnel={funnel} />
        <LiquidityForecast forecast={forecast} />
        <FinancialObligations
          obligations={obligations}
          onRefresh={handleRefresh}
        />
        <RevenueInventory inventory={revenueInventory} />
        <OperationalIndicators scores={scores} />
        <ReadinessLedger history={history} />
      </div>

      {/* Audit Evidence Logs Sidebar */}
      <div className="lg:col-span-4 bg-[#0a0c10]/60 border border-white/10 rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="space-y-1">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-widest">
              Evidence Block Explorer
            </h3>
            <p className="text-[9px] text-gray-500 uppercase font-mono">
              Traceability: ACTIVE
            </p>
          </div>
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
        </div>

        <div className="space-y-3">
          {history.slice(0, 10).map((audit: any, index: number) => (
            <div
              key={audit.hash || index}
              className="p-3 bg-white/[0.02] border border-white/5 rounded-xl space-y-1.5 hover:border-white/10 transition-colors group"
            >
              <div className="flex items-center justify-between text-[9px] font-mono">
                <span
                  className="text-gray-500 font-bold group-hover:text-cyan-400 transition-colors"
                  title={audit.hash}
                >
                  {audit.hash
                    ? audit.hash.substring(0, 16) + "..."
                    : `SNAP-${index}`}
                </span>
                <span
                  className={
                    audit.score >= 90
                      ? "text-emerald-400 font-black tracking-widest uppercase"
                      : "text-amber-400 font-black tracking-widest uppercase"
                  }
                >
                  {audit.score >= 90 ? "VERIFIED" : "WARNING"}
                </span>
              </div>
              <div className="text-[10px] font-bold text-white uppercase tracking-tight">
                Readiness Snapshot ({audit.score}%)
              </div>
              <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                {audit.memo || "Automated system readiness snapshot."}
              </p>
            </div>
          ))}
          {history.length === 0 && (
            <div className="text-center py-8 text-gray-600 font-mono text-[10px] uppercase">
              No recent evidence blocks found.
            </div>
          )}
        </div>

        <button className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition">
          Export Forensic Evidence
        </button>
      </div>
    </div>
  );
}

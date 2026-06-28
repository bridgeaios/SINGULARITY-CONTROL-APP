import React, { useState, useEffect } from 'react';
import { VPSState } from '../types.js';
import { fetchJson } from '../utils/fetchHelper.js';
import StudioHeader from './studio/StudioHeader';
import AuditResults from './studio/AuditResults';
import ReadinessScorecard from './studio/ReadinessScorecard';
import StudioTelemetry from './studio/StudioTelemetry';
import ProviderMatrix from './studio/ProviderMatrix';
import AgentControlCenter from './studio/AgentControlCenter';
import ConflictExplainer from './studio/ConflictExplainer';
import KnowledgeMemoryLayer from './studio/KnowledgeMemoryLayer';
import WorkflowGovernance from './studio/WorkflowGovernance';
import TreasurySimulator from './studio/TreasurySimulator';
import SecurityAudit from './studio/SecurityAudit';
import CommercePortal from './studio/CommercePortal';
import DeepSwarmMarket from './studio/DeepSwarmMarket';
import LiveMerkleAudit from './studio/LiveMerkleAudit';

interface SingularityAIStudioProps {
  nonTechMode: boolean;
  vpsState: VPSState;
}

interface Provider {
  name: string;
  status: string;
  model: string;
  latency: number;
  auth: boolean;
  quota: string;
  timeout: string;
  fallback: string;
  cost: string;
}

interface Collection {
  name: string;
  points: number;
  dimensions: number;
}

interface Workflow {
  name: string;
  status: string;
  frequency: string;
  checksCompleted: number;
  lastRun: string;
}

interface AuditDetails {
  timestamp: string;
  platformReadiness: number;
  aiStudioReadiness: number;
  dashboardReadiness: number;
  treasuryReadiness: number;
  hemisyncReadiness: number;
  knowledgeLayerReadiness: number;
  securityReadiness: number;
  consolidatedScore: number;
  status: string;
  filePath_unused?: string;
  providersTested?: any[];
  conflictExplainerStatus?: string;
  securityFlags?: any;
  knowledgeRetrievalStatus?: any;
}

export default function SingularityAIStudio({ nonTechMode, vpsState }: SingularityAIStudioProps) {
  // Local dynamic metrics
  const [providers, setProviders] = useState<Record<string, Provider>>({
    gemini: { name: "Gemini AI", status: "connected", model: "gemini-3.5-flash", latency: 135, auth: true, quota: "1M RPM", timeout: "30s", fallback: "Ollama (Llama3)", cost: "$0.0003 / 1k tokens" },
    openai: { name: "OpenAI Client", status: "degraded", model: "gpt-4o", latency: 210, auth: false, quota: "N/A", timeout: "15s", fallback: "Gemini", cost: "$0.0050 / 1k tokens" },
    openrouter: { name: "OpenRouter", status: "connected", model: "various", latency: 290, auth: false, quota: "Free/Tier-1", timeout: "20s", fallback: "Ollama", cost: "Model Dependent" },
    ollama: { name: "Ollama Network", status: "connected", model: "llama3:local", latency: 38, auth: true, quota: "Unlimited (Host bound)", timeout: "10s", fallback: "Local CPU Models", cost: "$0.0000 (Local Execution)" },
    local: { name: "Local CPU Models", status: "connected", model: "phi3:local", latency: 15, auth: true, quota: "Unlimited", timeout: "20s", fallback: "Graceful Simulation", cost: "$0.0000" }
  });

  const [kb, setKb] = useState({
    vectorSync: "connected",
    vectorStore: "Qdrant Cluster",
    pointCount: 42510,
    indexingPipeline: "text-embedding-3: Active",
    collections: [
      { name: "skills_knowledgebase", points: 28140, dimensions: 1536 },
      { name: "system_history", points: 10450, dimensions: 1536 },
      { name: "executive_decisions", points: 3920, dimensions: 1536 }
    ] as Collection[],
    embeddingLatency: 16,
    retrievalLatency: 18
  });

  const [telemetry, setTelemetry] = useState({
    latency: [120, 145, 115, 130, 150, 128, 142],
    availability: 99.98,
    tokenConsumptionDaily: 1425000,
    executionSuccessRate: 99.2,
    failureRate: 0.8,
    fallbackActivations: 12,
    modelUtilization: { gemini: 84, ollama: 12, local: 4 }
  });

  const [workflows, setWorkflows] = useState<Workflow[]>([
    { name: "Swarm Health Monitor", status: "Active", frequency: "continuous", checksCompleted: 14280, lastRun: new Date(Date.now() - 30000).toISOString() },
    { name: "Auto Diagnostic Loop", status: "Active", frequency: "every 5 min", checksCompleted: 284, lastRun: new Date(Date.now() - 120000).toISOString() },
    { name: "Autonomous Drift Review", status: "Active", frequency: "every hour", checksCompleted: 24, lastRun: new Date(Date.now() - 900000).toISOString() },
    { name: "Strategic Treasury Report", status: "Suspended", frequency: "daily (manual trig)", checksCompleted: 1, lastRun: new Date(Date.now() - 86450000).toISOString() }
  ]);

  const [scores, setScores] = useState({
    platform: 100,
    aiStudio: 100,
    dashboard: 98.8,
    treasury: 0,
    hemisync: 100,
    knowledgeLayer: 95,
    security: 100,
    consolidated: 49.11
  });

  const [auditLoading, setAuditLoading] = useState(false);
  const [lastAuditResult, setLastAuditResult] = useState<{ filePath: string; status: string; score?: number; details: AuditDetails } | null>(null);
  
  // Tactical simulation slider states
  const [simUbi, setSimUbi] = useState(25);
  const [simLeads, setSimLeads] = useState(2000);
  const [simConversion, setSimConversion] = useState(12.5);

  // Fetch true states on mount if API is live
  useEffect(() => {
    const loadStudioState = async () => {
      const data = await fetchJson<any>('/api/ai-studio/state');
      if (data) {
        setProviders(data.providers);
        setKb(data.knowledgeBase);
        setTelemetry(data.telemetry);
        setWorkflows(data.workflows);
        setScores(data.scores);
      } else {
        console.warn("Using local fallback state for AI Studio parameters.");
      }
    };
    loadStudioState();
  }, []);

  const handleRunAudit = async () => {
    setAuditLoading(true);
    const data = await fetchJson<any>('/api/ai-studio/run-audit', {
      method: 'POST'
    });
    if (data) {
      setLastAuditResult(data);
    }
    setAuditLoading(false);
  };

  // Calculation parameters for UBI Simulator
  const simulatedMonthlyRevenue = (simLeads * (simConversion / 100) * 150); // average lead deal $150
  const simulatedTotalBurn = 1750 + (simUbi * 12); // Base $1750 + UBI payout for 12 nodes
  const simulatedNetRevenue = simulatedMonthlyRevenue - simulatedTotalBurn;
  const simulatedTreasuryDuration = simulatedNetRevenue > 0 ? "Infinite (Positive Outflows)" : `${Math.max(1, Math.round(vpsState.businessMetrics.treasuryTotal / Math.abs(simulatedNetRevenue)))} Months`;

  return (
    <div className="space-y-8" id="singularity-ai-studio-component">
      
      <StudioHeader 
        handleRunAudit={handleRunAudit} 
        auditLoading={auditLoading} 
        lastAuditResult={lastAuditResult} 
      />

      {lastAuditResult && (
        <AuditResults lastAuditResult={lastAuditResult} />
      )}

      {/* Overview stats block (Production Readiness) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <ReadinessScorecard scores={scores} />
        <StudioTelemetry telemetry={telemetry} />
      </div>

      {/* Main Workspace Split: Provider Validation & Multi-Agent monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProviderMatrix providers={providers} />
        <AgentControlCenter agents={vpsState.agents} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CommercePortal />
        <DeepSwarmMarket />
      </div>

      <LiveMerkleAudit />

      {/* Advanced Conflict Explainer Upgrade & Knowledge Memory Layer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ConflictExplainer />
        <KnowledgeMemoryLayer kb={kb} />
      </div>

      {/* Autonomous Workflow Monitor & Tactical Founder Simulation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WorkflowGovernance workflows={workflows} />
        <TreasurySimulator 
          simUbi={simUbi} setSimUbi={setSimUbi}
          simLeads={simLeads} setSimLeads={setSimLeads}
          simConversion={simConversion} setSimConversion={setSimConversion}
          simulatedMonthlyRevenue={simulatedMonthlyRevenue}
          simulatedTotalBurn={simulatedTotalBurn}
          simulatedNetRevenue={simulatedNetRevenue}
          simulatedTreasuryDuration={simulatedTreasuryDuration}
        />
      </div>

      <SecurityAudit />
    </div>
  );
}

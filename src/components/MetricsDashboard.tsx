import React, { useState, useEffect } from 'react';
import { RefreshCw, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { VPSState } from '../types';
import CountUp from './common/CountUp';

// Modular Sub-components
import BentoMetrics from './metrics/BentoMetrics';
import FunnelAnalytics from './metrics/FunnelAnalytics';
import TwinLeaderboard from './metrics/TwinLeaderboard';
import TelemetryChart from './metrics/TelemetryChart';
import AlertManager from './metrics/AlertManager';
import GeminiAnalytics from './metrics/GeminiAnalytics';
import EconomicSimulator from './metrics/EconomicSimulator';

interface MetricsDashboardProps {
  state: VPSState;
  nonTechMode?: boolean;
  onConvergeIntelligence?: () => void;
  economicAnchor?: string | null;
  governedTreasury?: any;
}

export default function MetricsDashboard({ state, nonTechMode = false, onConvergeIntelligence, economicAnchor, governedTreasury }: MetricsDashboardProps) {
  const [ubiVolume, setUbiVolume] = useState<number>(25);
  const [marketingBudget, setMarketingBudget] = useState<number>(2000);
  const [ethicalStrictness, setEthicalStrictness] = useState<number>(95);

  const [history, setHistory] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<'cpuUsage' | 'queueLatency' | 'treasuryTotal'>('cpuUsage');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleThresholdInput, setRuleThresholdInput] = useState<string>('');

  const loadTelemetry = async () => {
    try {
      const res = await fetch('/api/telemetry/query');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setHistory(data.history || []);
        setRules(data.rules || []);
        setAlerts(data.activeAlerts || []);
      } else {
        throw new Error("Invalid response from telemetry API");
      }
    } catch (err) {
      console.warn("Telemetry query fallback active:", err);
      const now = Date.now();
      const mockHistory = Array.from({ length: 15 }, (_, i) => ({
        timestamp: new Date(now - (14 - i) * 10 * 60 * 1000).toISOString(),
        cpuUsage: parseFloat((40 + Math.sin(i / 2) * 15 + Math.random() * 5).toFixed(1)),
        queueLatency: Math.round(120 + Math.cos(i / 1.5) * 40 + Math.random() * 10),
        treasuryTotal: 124540.80 + i * 42.50
      }));
      setHistory(mockHistory);
      setRules([
        { id: "rule-1", metric: "cpuUsage", threshold: 80, comparison: "gt", enabled: true, displayName: "VPS CPU Usage Limit", unit: "%", operator: "gt" },
        { id: "rule-2", metric: "ramUsage", threshold: 6, comparison: "gt", enabled: true, displayName: "VPS RAM Exhaustion Boundary", unit: "GB", operator: "gt" },
        { id: "rule-3", metric: "faultThreshold", threshold: 1, comparison: "gt", enabled: true, displayName: "Swarm Container Fault Threshold", unit: "%", operator: "gt" },
        { id: "rule-4", metric: "queueLatency", threshold: 150, comparison: "gt", enabled: true, displayName: "Process Message Queue Latency Spike", unit: "ms", operator: "gt" },
        { id: "rule-5", metric: "budgetBurn", threshold: 3000, comparison: "gt", enabled: true, displayName: "Monthly Budget Burn Threshold", unit: "USD", operator: "gt" }
      ]);
    }
  };

  const updateAlertRule = async (ruleId: string, enabled?: boolean, val?: number) => {
    try {
      const res = await fetch('/api/telemetry/alert-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruleId, enabled, threshold: val })
      });
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setRules(data.rules);
        setEditingRuleId(null);
        loadTelemetry();
      }
    } catch (err) { console.error(err); }
  };

  const runAiSummarize = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/telemetry/summarize', { method: 'POST' });
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setAiSummary(data.summary);
      }
    } finally { setAiLoading(false); }
  };

  useEffect(() => {
    loadTelemetry();
    const t = setInterval(loadTelemetry, 5000);
    return () => clearInterval(t);
  }, []);

  const { systemMetrics, businessMetrics, campaigns, twins } = state;

  const predictedLeads = Math.round(businessMetrics.leadFunnel.leads * (marketingBudget / 2000));
  const conversionQuotient = 12.5;
  const predictedRevenue = predictedLeads * (37500 / 2000); // Base target is $37500 at 2000 leads
  const simulatedBurnRate = Math.round(businessMetrics.monthlyBurn + (ubiVolume * 25));
  const executionRiskScore = Math.round(Math.max(10, Math.min(99, (ubiVolume * 1.5) - (ethicalStrictness * 0.4) + (systemMetrics.cpuUsage * 0.2))));

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6" 
      id="metrics-telemetry-dashboard"
    >
      
      {/* Dashboard Executive Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)] ${
              state.readiness.consolidated === 100 ? 'bg-emerald-500 shadow-emerald-500/80' : 'bg-cyan-500 shadow-cyan-500/80'
            }`}></div>
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] font-mono text-emerald-400">
              Core Nominal
            </span>
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Singularity <span className="text-gray-500">Executive</span></h2>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs text-gray-500 max-w-md leading-relaxed">
              Global monitoring of cognitive cluster performance, digital twin evolution, and decentralized treasury drift.
            </p>
            {governedTreasury?.stage2AState === 'GOVERNED' && (
              <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-widest animate-pulse">
                Governed 2A
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 mr-4 text-right">
            <div>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Engine Mode</p>
              <p className="text-[10px] text-cyan-400 font-mono font-bold">Deterministic</p>
            </div>
            <div>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Readiness</p>
              <p className="text-[10px] text-emerald-400 font-mono font-bold"><CountUp value={state.readiness.consolidated} suffix="%" /></p>
            </div>
            <div>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Drift Lvl</p>
              <p className="text-[10px] text-gray-300 font-mono font-bold"><CountUp value={state.hemisync.unresolvedConflicts} suffix="x" /></p>
            </div>
          </div>
          <button 
            onClick={onConvergeIntelligence}
            className="px-4 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/20 transition cursor-pointer flex flex-col items-center justify-center min-w-[120px] group"
          >
            <Zap className="w-4 h-4 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-[9px] uppercase font-bold tracking-widest">Converge</span>
          </button>
          <button 
            onClick={loadTelemetry}
            className="p-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 rounded-2xl border border-cyan-500/20 transition cursor-pointer"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants} className="lg:col-span-4">
          <BentoMetrics 
            businessMetrics={businessMetrics} 
            systemMetrics={systemMetrics} 
            nonTechMode={nonTechMode} 
            governedTreasury={governedTreasury}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-2">
          <FunnelAnalytics 
            businessMetrics={businessMetrics} 
            campaigns={campaigns} 
            economicAnchor={economicAnchor}
          />
        </motion.div>
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <TwinLeaderboard twins={twins} />
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-3">
          <TelemetryChart 
            selectedMetric={selectedMetric} 
            setSelectedMetric={setSelectedMetric} 
            history={history} 
          />
        </motion.div>
        <motion.div variants={itemVariants} className="lg:col-span-1">
          <AlertManager 
            rules={rules} alerts={alerts}
            editingRuleId={editingRuleId} setEditingRuleId={setEditingRuleId}
            ruleThresholdInput={ruleThresholdInput} setRuleThresholdInput={setRuleThresholdInput}
            updateAlertRule={updateAlertRule}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-2">
          <GeminiAnalytics 
            aiLoading={aiLoading} 
            aiSummary={aiSummary} 
            runAiSummarize={runAiSummarize} 
          />
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-2">
          <EconomicSimulator 
            ubiVolume={ubiVolume} setUbiVolume={setUbiVolume}
            marketingBudget={marketingBudget} setMarketingBudget={setMarketingBudget}
            ethicalStrictness={ethicalStrictness} setEthicalStrictness={setEthicalStrictness}
            predictedLeads={predictedLeads} predictedRevenue={predictedRevenue}
            simulatedBurnRate={simulatedBurnRate} executionRiskScore={executionRiskScore}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

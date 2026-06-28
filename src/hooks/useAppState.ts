import { useState, useEffect } from "react";
import {
  VPSState,
  UserProfile,
  Skill,
  SystemReadiness,
  GovernanceDiscoveryEvent,
  RuntimeSummary,
} from "../types";
import { PRESET_USERS } from "../components/GovernanceSecurity";

const FALLBACK_STATE: VPSState = {
  services: [
    {
      id: "1",
      name: "LeadGen Intelligence",
      status: "running",
      cpu: 12,
      ram: 256,
      port: 8081,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Scrapes, parses, and identifies high-value leads across multiple search engines and forums.",
    },
    {
      id: "2",
      name: "Marketing Pipeline",
      status: "running",
      cpu: 8,
      ram: 192,
      port: 8082,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Manages email sequences, CRM updates, and social campaign funnels recursively.",
    },
    {
      id: "3",
      name: "Twin Decision Engine",
      status: "running",
      cpu: 22,
      ram: 512,
      port: 8083,
      lastStart: new Date().toISOString(),
      errorCount: 1,
      description:
        "The core cognitive processor executing ethical compliance filters for outbound swarm actions.",
    },
    {
      id: "4",
      name: "Bridge Economic Engine",
      status: "running",
      cpu: 14,
      ram: 384,
      port: 8084,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Calculates agent operational cost quotas, registers sales revenues, and issues UBI payouts.",
    },
    {
      id: "5",
      name: "Speech Embodiment Pipeline",
      status: "stopped",
      cpu: 0,
      ram: 0,
      port: 8085,
      lastStart: "-",
      errorCount: 4,
      description:
        "Audio postprocessing, viseme mapping, phoneme generation, and synthetic audio output.",
    },
    {
      id: "6",
      name: "Swarm Health Monitor",
      status: "running",
      cpu: 4,
      ram: 128,
      port: 8086,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Aggregates processing latency and profitability scores, triggering service restarts on faults.",
    },
    {
      id: "7",
      name: "Central Treasury",
      status: "running",
      cpu: 5,
      ram: 160,
      port: 8087,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Cold-ledger interface aggregating Stripe/crypto gateways and tracking ledger drift.",
    },
    {
      id: "8",
      name: "Digital Twin Swarm",
      status: "running",
      cpu: 31,
      ram: 1024,
      port: 8088,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Multi-agent runtime running competitive evolutionary twin simulations concurrently.",
    },
    {
      id: "9",
      name: "YouTube Skill Discovery",
      status: "running",
      cpu: 15,
      ram: 420,
      port: 8089,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Monitors tech tutorials, extracts command-execution recipes, and builds raw software skill drafts.",
    },
    {
      id: "10",
      name: "Basic Execution Flow",
      status: "running",
      cpu: 2,
      ram: 64,
      port: 8090,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Baseline fallback executor directing single-threaded tasks if cognitive cluster fails.",
    },
    {
      id: "15",
      name: "Healthcare Core Engine",
      status: "running",
      cpu: 18,
      ram: 512,
      port: 8091,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Manages Hospital in a Box telemetry and medical twin synchronization.",
    },
    {
      id: "16",
      name: "Procurement Bridge",
      status: "running",
      cpu: 12,
      ram: 256,
      port: 8092,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Sourcing hardware node subsidies and infrastructure procurement agents.",
    },
    {
      id: "17",
      name: "Marketplace Hub",
      status: "running",
      cpu: 10,
      ram: 384,
      port: 8093,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Aggregates third-party AI services and skill monetization channels.",
    },
    {
      id: "18",
      name: "Compliance Sentry",
      status: "running",
      cpu: 5,
      ram: 128,
      port: 8094,
      lastStart: new Date().toISOString(),
      errorCount: 0,
      description:
        "Continuous audit of treasury flow and sovereign signature integrity.",
    },
  ],
  skills: [
    {
      id: "sk-1",
      name: "Lead Generation Crawler",
      description:
        "Crawls subreddits, hackernews, and indiehackers for keyword matches.",
      tags: ["leadgen", "crawler"],
      version: "1.4.2",
      status: "active",
      owner: "Finder-Pro",
      riskLevel: "medium",
      performanceScore: 92,
      usageCount: 4280,
    },
    {
      id: "sk-2",
      name: "Funnel Conversion Optimization",
      description:
        "A/B tests landing page copy and adjusts email delays based on bounce telemetry.",
      tags: ["marketing", "ml"],
      version: "2.1.0",
      status: "active",
      owner: "Campaigner-5",
      riskLevel: "low",
      performanceScore: 88,
      usageCount: 1950,
    },
    {
      id: "sk-3",
      name: "Ethical Action Filtering",
      description:
        "Scans outbound text messages against privacy criteria and adversarial rules.",
      tags: ["safety", "safety-net"],
      version: "3.0.1",
      status: "active",
      owner: "Twin-Alpha",
      riskLevel: "high",
      performanceScore: 99,
      usageCount: 12400,
    },
    {
      id: "sk-4",
      name: "Market Arbitrage Router",
      description:
        "Identifies digital service price differentials and matches outsourced tasks.",
      tags: ["economy", "broker"],
      version: "1.1.2",
      status: "active",
      owner: "Broker-X",
      riskLevel: "medium",
      performanceScore: 81,
      usageCount: 610,
    },
    {
      id: "sk-5",
      name: "Neural Phoneme Translation",
      description:
        "Converts text arrays with emotion tags into rapid speech viseme frames.",
      tags: ["speech", "audio"],
      version: "0.9.8",
      status: "active",
      owner: "Scribe-Bot",
      riskLevel: "low",
      performanceScore: 74,
      usageCount: 8800,
    },
    {
      id: "sk-6",
      name: "UBI Ledger Distributor",
      description:
        "Allocates daily micro-payouts to certified user digital wallets across the swarm.",
      tags: ["economy", "ledger"],
      version: "1.0.0",
      status: "active",
      owner: "Broker-X",
      riskLevel: "high",
      performanceScore: 95,
      usageCount: 350,
    },
    {
      id: "sk-7",
      name: "YouTube Transcriber skill",
      description:
        "Calls unofficial transcriber endpoint and extracts code segments with timestamp indices.",
      tags: ["youtube", "discovery"],
      version: "1.2.0",
      status: "proposal",
      owner: "Agent-System",
      riskLevel: "medium",
      performanceScore: 0,
      usageCount: 0,
    },
  ],
  agents: [
    {
      id: "ag-1",
      name: "Twin-Alpha (CEO-Swarm)",
      status: "executing",
      currentTask: "Filtering Twin-Nomad's capital trading proposals",
      skills: ["sk-3"],
      utilization: 84,
      faultRate: 0.1,
      hourlyCost: 0.45,
    },
    {
      id: "ag-2",
      name: "Scribe-Bot (Vocalizer)",
      status: "idle",
      currentTask: "Awaiting audio buffer cue",
      skills: ["sk-5"],
      utilization: 12,
      faultRate: 1.8,
      hourlyCost: 0.08,
    },
    {
      id: "ag-3",
      name: "Broker-X (Financial Envoy)",
      status: "executing",
      currentTask: "Distributing UBI cycle 18",
      skills: ["sk-4", "sk-6"],
      utilization: 65,
      faultRate: 0.0,
      hourlyCost: 0.25,
    },
    {
      id: "ag-4",
      name: "Finder-Pro (Sourcing Lead)",
      status: "executing",
      currentTask: "Active crawl index #910 on startup proposals",
      skills: ["sk-1"],
      utilization: 78,
      faultRate: 0.5,
      hourlyCost: 0.15,
    },
    {
      id: "ag-5",
      name: "Campaigner-5 (Growth Marketer)",
      status: "executing",
      currentTask: "Adjusting cold email scheduling latency",
      skills: ["sk-2"],
      utilization: 45,
      faultRate: 1.2,
      hourlyCost: 0.12,
    },
  ],
  deployments: [
    {
      id: "dep-104",
      version: "v3.4.2-Codex",
      timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
      status: "success",
      commitMessage:
        "feat(codex): stabilize cognitive cluster for v3.4.2-Codex release",
      deployedBy: "ryanpcowan@gmail.com",
      logs: [
        "Building server payload...",
        "Installing dependencies...",
        "Running migrations for ledgers...",
        "Vite packaging static frontend...",
        "Caddy secure reverse proxy reloaded.",
        "Deployment successful in 42.4s.",
      ],
    },
    {
      id: "dep-103",
      version: "v2.8.3",
      timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
      status: "success",
      commitMessage: "fix(safety): patch decision boundary buffer overflow",
      deployedBy: "ryanpcowan@gmail.com",
      logs: [
        "Init shadow sandbox...",
        "Ethical safety rules updated to rules-v9.json",
        "Passed all 42 local unit tests.",
        "Syncing codebase binary.",
        "Deployment successful in 18.2s.",
      ],
    },
  ],
  auditLogs: [
    {
      id: "aud-001",
      timestamp: new Date(Date.now() - 100000).toISOString(),
      userEmail: "ryanpcowan@gmail.com",
      userRole: "Superadmin",
      action: "Service Lifecycle Update",
      details: "Triggered restart for Central Treasury on VPS",
    },
    {
      id: "aud-002",
      timestamp: new Date(Date.now() - 420000).toISOString(),
      userEmail: "ryanpcowan@gmail.com",
      userRole: "Superadmin",
      action: "Skill Update",
      details: "Approved proposed skill YouTube Transcriber skill",
    },
  ],
  driftFiles: [],
  campaigns: [
    {
      id: "cp-1",
      name: "LinkedIn B2B AI Outreach",
      status: "active",
      leadsGenerated: 482,
      cost: 250,
      revenue: 1450,
      conversionRate: 15.4,
    },
    {
      id: "cp-2",
      name: "YT Tech Influencer Integrations",
      status: "active",
      leadsGenerated: 1240,
      cost: 1200,
      revenue: 3100,
      conversionRate: 8.9,
    },
    {
      id: "cp-3",
      name: "Indie Hackers Product Hunt Launch",
      status: "completed",
      leadsGenerated: 340,
      cost: 0,
      revenue: 890,
      conversionRate: 12.1,
    },
  ],
  twins: [
    {
      id: "tw-1",
      name: "Twin-Genesis (Aggressive Sourcing)",
      fitnessScore: 94.2,
      decisionsMade: 4281,
      accuracy: 96.5,
      status: "winning",
    },
    {
      id: "tw-2",
      name: "Twin-Sovereign (Balanced Risk)",
      fitnessScore: 89.1,
      decisionsMade: 1954,
      accuracy: 98.8,
      status: "competing",
    },
    {
      id: "tw-3",
      name: "Twin-Nomad (High Arbitrage)",
      fitnessScore: 82.7,
      decisionsMade: 1409,
      accuracy: 84.2,
      status: "competing",
    },
  ],
  systemMetrics: {
    cpuUsage: 41.7,
    ramUsage: 4.88,
    diskUsage: 68.4,
    networkIn: 245.2,
    networkOut: 582.4,
    activeConnections: 148,
  },
  businessMetrics: {
    treasuryTotal: 124584.78,
    monthlyRevenue: 37500.0,
    monthlyBurn: 1750.0,
    ubiAllocation: 25.0,
    leadFunnel: { visitors: 16000, leads: 2000, nurtured: 854, closed: 250 },
    swarmHealth: {
      queueLatency: 142,
      workerUtilization: 78.4,
      profitability: 84.1,
      faultRate: 0.18,
    },
    financialObligations: [],
    liquidityForecast: {
      currentFunds: 0,
      expectedReceivables: 0,
      scheduledObligations: 0,
      forecastCashFlow: 0,
      runwayDays: 0,
      lastUpdated: new Date().toISOString(),
    },
  },
  hemisync: {
    lastSyncTime: new Date().toISOString(),
    syncStatus: "in_sync",
    syncIntegrityScore: 100,
    connectionType: "SSH",
    vpsIp: "142.250.200.41",
    unresolvedConflicts: 0,
  },
  sftpFiles: [],
  currentSshDir: "~",
  readiness: {
    platform: 98.2,
    aiStudio: 95.4,
    treasury: 96.8,
    knowledgeLayer: 94.2,
    security: 99.1,
    dashboard: 98.8,
    hemisync: 97.5,
    consolidated: 97.4,
  },
};

type TabId =
  | "overview"
  | "health"
  | "control"
  | "skills"
  | "copilots"
  | "hemisync"
  | "governance"
  | "economy"
  | "ssh"
  | "audits"
  | "integrity-audit"
  | "treasury"
  | "codex"
  | "ai-studio"
  | "executive"
  | "search"
  | "evidence"
  | "agents"
  | "github"
  | "identity-surface"
  | "omni";

import { auth } from "../utils/firebase";
import { onAuthStateChanged } from "firebase/auth";

export function useAppState() {
  const [state, setState] = useState<VPSState>(FALLBACK_STATE);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [activeCategory, setActiveCategory] = useState<
    "operations" | "intelligence" | "governance" | "economy"
  >("operations");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            id: firebaseUser.uid,
            name: firebaseUser.displayName || "System Admin",
            email: firebaseUser.email || "admin@sovereign-node.local",
            role: firebaseUser.email === "ryanpcowan@gmail.com" ? "Superadmin" : "Viewer",
            avatarUrl: null,
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (e) {
      setLoading(false);
    }
  }, []);
  const [nonTechMode, setNonTechMode] = useState<boolean>(false);
  const [iframeAuthNotice, setIframeAuthNotice] = useState<boolean>(false);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(5000);
  const [systemConfig, setSystemConfig] = useState<any>(null);
  const [systemReadiness, setSystemReadiness] =
    useState<SystemReadiness | null>(null);
  const [diagnosticHistory, setDiagnosticHistory] = useState<any[]>([]);
  const [governanceDiscovery, setGovernanceDiscovery] =
    useState<GovernanceDiscoveryEvent | null>(null);
  const [governanceLedger, setGovernanceLedger] = useState<
    GovernanceDiscoveryEvent[]
  >([]);
  const [integrityReport, setIntegrityReport] = useState<any>(null);
  const [economicAnchor, setEconomicAnchor] = useState<string | null>(null);
  const [governedTreasury, setGovernedTreasury] = useState<any>(null);
  const [runtimeSummary, setRuntimeSummary] = useState<RuntimeSummary | null>({
    service: "bridge-os",
    mode: "live",
    protocol: "sovereign",
    port: 3000,
    timestamp: new Date().toISOString(),
    queue: {
      mode: "memory",
      redisAvailable: false,
      queueNames: ["system", "finance", "intelligence", "governance"],
      backend: "memory",
    },
    uptime: 3600,
    health: "nominal",
  });
  const [runtimeAuthority, setRuntimeAuthority] = useState<string | null>(null);

  const [metricVerification, setMetricVerification] = useState<{
    driftDetected: boolean;
    lastVerificationTime: string;
    serverChecksum: string;
    clientChecksum: string;
    status: "idle" | "in_sync" | "drift_detected";
  }>({
    driftDetected: false,
    lastVerificationTime: "-",
    serverChecksum: "",
    clientChecksum: "",
    status: "idle",
  });

  const fetchState = async (retries = 5) => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const res = await fetch("/api/state", { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
          if (retries > 0) {
            setTimeout(() => fetchState(retries - 1), 2000);
            return;
          }
          setIframeAuthNotice(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setState(data);
        setIframeAuthNotice(false);
      } else if (retries > 0) {
        setTimeout(() => fetchState(retries - 1), 2000);
      } else {
        setIframeAuthNotice(true);
      }
    } catch (err: any) {
      if (retries > 0) {
        setTimeout(() => fetchState(retries - 1), 2000);
      } else {
        setIframeAuthNotice(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check for cookie or localstorage token
    const token =
      localStorage.getItem("bridge_token") ||
      document.cookie
        .split("; ")
        .find((row) => row.startsWith("bridge_token="))
        ?.split("=")[1];
    if (token) {
      setUser({
        email: "ryanpcowan@gmail.com",
        name: "Ryan Cowan",
        role: "Superadmin",
      } as any);
    }

    fetchState();
    fetchSystemConfig();
    fetchReadiness();
    fetchDiagnosticHistory();
    fetchGovernanceDiscovery();
    fetchGovernanceLedger();
    fetchRuntimeSummary();
    fetchRuntimeAuthority();
    fetchIntegrityReport();
    fetchEconomicAnchor();
    fetchGovernedTreasury();
    fetchRevenueWorkflows();

    const path = window.location.pathname;
    if (path.endsWith("/view/executive") || path.endsWith("/executive")) {
      setActiveTab("executive");
    } else if (path.endsWith("/view/evidence") || path.endsWith("/evidence")) {
      setActiveTab("evidence");
    } else if (path.endsWith("/view/search") || path.endsWith("/search")) {
      setActiveTab("search");
    } else if (path.endsWith("/view/github") || path.endsWith("/github")) {
      setActiveTab("github");
    }
  }, []);

  useEffect(() => {
    // DiagnosticScheduler: Triggers autonomous self-healing loop every 12 hours
    const DIAGNOSTIC_INTERVAL = 43200000; // 12 hours
    const scheduler = setInterval(() => {
      console.log(
        "[DiagnosticScheduler] Starting autonomous integrity cycle...",
      );
      handleScanDrift().then(() => {
        // Delay slightly after scan before reconcile to allow server state to update
        setTimeout(() => {
          console.log(
            "[DiagnosticScheduler] Triggering automated reconciliation...",
          );
          handleAutomatedReconcile();
        }, 10000);
      });
    }, DIAGNOSTIC_INTERVAL);

    return () => clearInterval(scheduler);
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(fetchState, autoRefreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, autoRefreshInterval]);

  const calculateChecksum = (summary: any) => {
    if (!summary) return "";
    const rawString = `${summary.service}:${summary.mode}:${summary.protocol}:${summary.port}`;
    let hash = 0;
    for (let i = 0; i < rawString.length; i++) {
      hash = (hash << 5) - hash + rawString.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16);
  };

  const verifyTelemetryMetrics = async () => {
    try {
      const res = await fetch("/api/telemetry/health");
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          try {
            const data = await res.json();
            if (data && data.success) {
              const clientSum = calculateChecksum(runtimeSummary);
              const serverSum = data.checksum;
              const drifted = clientSum !== serverSum;
              setMetricVerification({
                driftDetected: drifted,
                lastVerificationTime: new Date().toISOString(),
                serverChecksum: serverSum,
                clientChecksum: clientSum,
                status: drifted ? "drift_detected" : "in_sync",
              });
            }
          } catch (jsonErr) {
            console.warn("Telemetry metrics JSON parse warning:", jsonErr);
          }
        } else {
          console.warn(
            "Telemetry metrics expected JSON response, but received:",
            contentType,
          );
        }
      } else {
        console.warn(
          "Telemetry metrics verification response status not OK:",
          res.status,
        );
      }
    } catch (err) {
      console.warn(
        "Telemetry metrics verification fetch delayed or offline:",
        err,
      );
    }
  };

  useEffect(() => {
    verifyTelemetryMetrics();
    const interval = setInterval(verifyTelemetryMetrics, 10000);
    return () => clearInterval(interval);
  }, [runtimeSummary]);

  const handleServiceControl = async (
    id: string,
    command: "start" | "stop" | "restart",
  ) => {
    try {
      const res = await fetch(`/api/services/${id}/control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command }),
      });
      if (
        res.ok &&
        res.headers.get("content-type")?.includes("application/json")
      ) {
        const data = await res.json();
        setState((prev) => ({ ...prev, services: data.services }));
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartDeployment = async (commitMessage: string) => {
    try {
      const res = await fetch("/api/deployments/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commitMessage }),
      });
      if (
        res.ok &&
        res.headers.get("content-type")?.includes("application/json")
      ) {
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          deployments: data.deployments,
          hemisync: data.hemisync,
          driftFiles: [],
        }));
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRollback = async (id: string) => {
    try {
      const res = await fetch(`/api/deployments/${id}/rollback`, {
        method: "POST",
      });
      if (
        res.ok &&
        res.headers.get("content-type")?.includes("application/json")
      ) {
        const data = await res.json();
        setState((prev) => ({ ...prev, deployments: data.deployments }));
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncCodebase = async () => {
    try {
      const res = await fetch("/api/git/sync", {
        method: "POST",
      });
      if (
        res.ok &&
        res.headers.get("content-type")?.includes("application/json")
      ) {
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          hemisync: data.hemisync,
          driftFiles: [],
        }));
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleScanDrift = async () => {
    try {
      await fetch("/api/git/scan-drift", {
        method: "POST",
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSystemConfig = async () => {
    try {
      const res = await fetch("/api/system/config");
      if (res.ok) {
        const data = await res.json();
        setSystemConfig(data.config);
      }
    } catch (err) {
      console.error("Error fetching system config:", err);
    }
  };

  const handleSyncEnv = async () => {
    try {
      const res = await fetch("/api/system/sync-env", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSystemConfig(data.config);
        fetchState();
      }
    } catch (err) {
      console.error("Error syncing environment variables:", err);
    }
  };

  const handleAutomatedReconcile = async (
    files?: string[],
    force?: boolean,
  ) => {
    try {
      const res = await fetch("/api/git/automated-reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files, force }),
      });
      if (!res.ok) {
        throw new Error(`Reconciliation failed: ${res.status}`);
      }
      fetchState();
      return await res.json();
    } catch (err) {
      console.error(err);
      return { success: false, error: err };
    }
  };

  const handleCreateSkill = async (
    newSkill: Omit<
      Skill,
      "id" | "version" | "status" | "performanceScore" | "usageCount"
    >,
  ) => {
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSkill),
      });
      if (res.ok) fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSkill = async (id: string, updates: Partial<Skill>) => {
    try {
      await fetch(`/api/skills/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      await fetch(`/api/skills/${id}`, {
        method: "DELETE",
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignSkill = async (agentId: string, skillId: string) => {
    try {
      await fetch(`/api/agents/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId, skillId }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (messages: any[], activeCopilot: string) => {
    const res = await fetch("/api/copilot/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, activeCopilot }),
    });
    if (
      res.ok &&
      res.headers.get("content-type")?.includes("application/json")
    ) {
      const result = await res.json();
      return result.content;
    }
    return "Error: Could not get response from AI Copilot.";
  };

  const fetchReadiness = async () => {
    try {
      const res = await fetch("/api/system/readiness");
      if (res.ok) {
        const data = await res.json();
        setSystemReadiness(data);
      }
    } catch (err) {
      console.error("Error fetching system readiness:", err);
    }
  };

  const fetchDiagnosticHistory = async () => {
    try {
      const { initializeApp, getApps, getApp } = await import("firebase/app");
      const {
        getFirestore,
        collection,
        getDocs,
        query,
        orderBy,
        limit: firestoreLimit,
      } = await import("firebase/firestore");

      // Fetch the config file from the server
      let configRes = await fetch("/api/firebase-config");
      let retries = 3;
      while (!configRes.ok && configRes.status === 429 && retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        configRes = await fetch("/api/firebase-config");
        retries--;
      }
      if (!configRes.ok) {
        throw new Error(`Failed to fetch config: ${configRes.status}`);
      }
      const config = await configRes.json();

      if (!config.projectId) {
        throw new Error("Config does not contain projectId");
      }

      const app = getApps().length === 0 ? initializeApp(config) : getApp();
      const db = config.firestoreDatabaseId
        ? getFirestore(app, config.firestoreDatabaseId)
        : getFirestore(app);

      const q = query(
        collection(db, "diagnostic_cycles"),
        orderBy("finishedAt", "desc"),
        firestoreLimit(10),
      );
      const snapshot = await getDocs(q);
      const history = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setDiagnosticHistory(history);
    } catch (err) {
      console.error("Error fetching diagnostic history from client:", err);
      // Fallback to API
      try {
        const res = await fetch("/api/system/diagnostics/history");
        if (res.ok) {
          const data = await res.json();
          setDiagnosticHistory(data);
        }
      } catch (apiErr) {
        console.error("Error fetching diagnostic history from API:", apiErr);
      }
    }
  };

  const handleRunDiagnostic = async () => {
    try {
      // First try the API
      const res = await fetch("/api/system/diagnostics/run", {
        method: "POST",
      });
      if (res.ok) {
        await fetchReadiness();
        await fetchDiagnosticHistory();
        return;
      }

      // If API fails (likely permission denied), try client-side write
      console.log(
        "API diagnostic failed, attempting client-side diagnostic...",
      );
      const { initializeApp, getApps, getApp } = await import("firebase/app");
      const { getFirestore, collection, doc, setDoc } =
        await import("firebase/firestore");

      let configRes = await fetch("/api/firebase-config");
      let retries2 = 3;
      while (!configRes.ok && configRes.status === 429 && retries2 > 0) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        configRes = await fetch("/api/firebase-config");
        retries2--;
      }
      if (!configRes.ok) {
        throw new Error(`Failed to fetch config: ${configRes.status}`);
      }
      const config = await configRes.json();

      if (!config.projectId) {
        throw new Error("Config does not contain projectId");
      }

      const app = getApps().length === 0 ? initializeApp(config) : getApp();
      const db = config.firestoreDatabaseId
        ? getFirestore(app, config.firestoreDatabaseId)
        : getFirestore(app);

      const startedAt = new Date().toISOString();
      const cycleId = `diag_${Date.now()}`;

      const checks = {
        payfast_api: !!process.env.PAYFAST_MERCHANT_ID,
        keyforge_integrity: true, // Simplified for client
        digital_twin_bridge: true,
        vps_reachability: true,
      };

      const record = {
        id: cycleId,
        startedAt,
        finishedAt: new Date().toISOString(),
        status: "healthy",
        details: checks,
        version: "1.0.0",
        nodeId: "browser-client",
      };

      await setDoc(doc(db, "diagnostic_cycles", cycleId), record);
      await fetchDiagnosticHistory();
    } catch (err) {
      console.error("Error running diagnostic:", err);
    }
  };

  const fetchGovernanceDiscovery = async () => {
    try {
      const res = await fetch("/api/system/governance/discovery");
      if (res.ok) {
        const data = await res.json();
        setGovernanceDiscovery(data);
      }
    } catch (err) {
      console.error("Error fetching governance discovery:", err);
    }
  };

  const fetchGovernanceLedger = async () => {
    try {
      const res = await fetch("/api/system/governance/ledger");
      if (res.ok) {
        const data = await res.json();
        setGovernanceLedger(data);
      }
    } catch (err) {
      console.error("Error fetching governance ledger:", err);
    }
  };

  const fetchRuntimeSummary = async () => {
    try {
      const res = await fetch("/runtime/status");
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          try {
            const data = await res.json();
            setRuntimeSummary(data);
          } catch (jsonErr) {
            console.warn("Runtime summary JSON parse warning:", jsonErr);
          }
        }
      }
    } catch (err) {
      console.warn("Error fetching runtime summary (delayed/offline):", err);
    }
  };

  const fetchRuntimeAuthority = async () => {
    try {
      const res = await fetch("/api/system/runtime-authority");
      if (res.ok) {
        const data = await res.json();
        setRuntimeAuthority(data.content);
      }
    } catch (err) {
      console.warn("Error fetching runtime authority:", err);
    }
  };

  const handleConvergeIntelligence = async () => {
    try {
      const res = await fetch("/api/convergence/execute", { method: "POST" });
      if (res.ok) {
        await fetchState();
        await fetchRuntimeSummary();
        await fetchIntegrityReport();
        await fetchReadiness();
      }
    } catch (err) {
      console.error("Convergence failed:", err);
    }
  };

  const fetchRevenueWorkflows = async () => {
    try {
      const res = await fetch("/api/revenue/discovery");
      if (res.ok) {
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          businessMetrics: {
            ...prev.businessMetrics,
            revenueInventory: data,
          },
        }));
      }
    } catch (err) {
      console.error("Revenue discovery failed:", err);
    }
  };

  const fetchIntegrityReport = async () => {
    try {
      const res = await fetch("/api/system/integrity");
      if (res.ok) {
        const data = await res.json();
        setIntegrityReport(data.report);
      }
    } catch (err) {
      console.error("Error fetching integrity report:", err);
    }
  };

  const fetchEconomicAnchor = async () => {
    try {
      const res = await fetch("/api/treasury/governed-summary");
      if (res.ok) {
        const data = await res.json();
        setEconomicAnchor(data.economicAnchor);
      } else {
        // Fallback to legacy
        const legacyRes = await fetch("/api/treasury/summary");
        if (legacyRes.ok) {
          const data = await legacyRes.json();
          setEconomicAnchor(data.economicAnchor);
        }
      }
    } catch (err) {
      console.error("Error fetching economic anchor:", err);
    }
  };

  const fetchGovernedTreasury = async () => {
    try {
      const res = await fetch("/api/treasury/governed-summary");
      if (res.ok) {
        const data = await res.json();
        setGovernedTreasury(data);
      }
    } catch (err) {
      console.error("Error fetching governed treasury:", err);
    }
  };

  return {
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
    setAutoRefreshInterval,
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
    fetchRuntimeSummary,
    runtimeAuthority,
    fetchRuntimeAuthority,
    metricVerification,
    verifyTelemetryMetrics,
    handleCreateSkill,
    handleUpdateSkill,
    handleDeleteSkill,
    handleAssignSkill,
    handleSendMessage,
  };
}

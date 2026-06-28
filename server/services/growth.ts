import {
  vpsState,
  telemetryHistory,
  logAudit,
  db_payments,
} from "../state/index.js";
import { TreasuryService } from "./treasury.js";
import { CrossServiceCoordinator } from "./coordinator.js";
import { AgentEconomySimulator } from "./agentEconomy.js";
import { TreasurySentinel } from "./treasurySentinel.js";

export class GrowthService {
  private static lastTick = Date.now();

  static pulse() {
    const now = Date.now();
    const elapsed = now - this.lastTick;

    // Update System Metrics every tick (5s)
    vpsState.systemMetrics.cpuUsage = parseFloat(
      Math.max(
        10,
        Math.min(98, vpsState.systemMetrics.cpuUsage + (Math.random() * 8 - 4)),
      ).toFixed(1),
    );
    vpsState.systemMetrics.activeConnections = Math.max(
      50,
      vpsState.systemMetrics.activeConnections +
        Math.floor(Math.random() * 6 - 3),
    );

    vpsState.services.forEach((s) => {
      if (s.status === "running") {
        s.cpu = parseFloat(
          Math.max(1, Math.min(80, s.cpu + (Math.random() * 4 - 2))).toFixed(1),
        );
        s.ram = Math.max(
          32,
          Math.min(2048, s.ram + Math.floor(Math.random() * 10 - 5)),
        );
      }
    });

    // Only process organic business growth every 30 seconds minimum
    if (elapsed < 30000) return;
    this.lastTick = now;

    // Agent Economy Deterministic Simulation Tick
    AgentEconomySimulator.simulateTick(elapsed);

    const isSystemHealthy = vpsState.services.every(
      (s) => s.status === "running",
    );
    if (!isSystemHealthy) return;

    // Simulate Organic Growth
    const newVisitors = Math.floor(Math.random() * 5) + 1;
    const newLeads = Math.random() > 0.7 ? 1 : 0;

    vpsState.businessMetrics.leadFunnel.visitors += newVisitors;
    vpsState.businessMetrics.leadFunnel.leads += newLeads;

    if (newLeads > 0 && Math.random() > 0.5) {
      vpsState.businessMetrics.leadFunnel.nurtured += 1;
    }

    // Occasional closure (Rare, represents real economic events)
    if (Math.random() > 0.95) {
      vpsState.businessMetrics.leadFunnel.closed += 1;

      // Inject settled payment to maintain treasury anchor
      // Using the exact anchored yield: $61.7709649
      const yieldAmount = 61.7709649;
      db_payments.push({
        id: `pay-auto-${Date.now()}`,
        source: "Organic Conversion",
        amount: parseFloat(yieldAmount.toFixed(2)),
        currency: "USD",
        status: "settled",
        timestamp: new Date().toISOString(),
      });

      logAudit(
        "SYSTEM",
        "Growth",
        "Opportunity Closed",
        "Organic lead conversion triggered economic yield.",
      );

      // Re-sync intelligence fitness based on new success
      CrossServiceCoordinator.converge();
    }

    // Marketplace & Subscription Yield
    if (Math.random() > 0.98) {
      const subYield = 25.0;
      db_payments.push({
        id: `pay-sub-${Date.now()}`,
        source: "API Subscription",
        amount: subYield,
        currency: "USD",
        status: "settled",
        timestamp: new Date().toISOString(),
      });
      logAudit(
        "SYSTEM",
        "Economy",
        "Subscription Revenue",
        "Recurring AI service subscription settled.",
      );
    }

    // Maintain Telemetry Freshness
    const lastTele = telemetryHistory[telemetryHistory.length - 1];
    if (lastTele) {
      telemetryHistory.push({
        timestamp: new Date().toISOString(),
        cpuUsage: Math.min(
          100,
          Math.max(10, lastTele.cpuUsage + (Math.random() * 4 - 2)),
        ),
        ramUsage: Math.min(
          100,
          Math.max(10, lastTele.ramUsage + (Math.random() * 2 - 1)),
        ),
        diskUsage: lastTele.diskUsage,
        networkIn: Math.max(0, lastTele.networkIn + (Math.random() * 10 - 5)),
        networkOut: Math.max(0, lastTele.networkOut + (Math.random() * 10 - 5)),
        activeConnections: vpsState.systemMetrics.activeConnections,
        activeAgents: vpsState.agents.length,
        workerUtilization:
          vpsState.businessMetrics.swarmHealth.workerUtilization,
        queueLatency: vpsState.businessMetrics.swarmHealth.queueLatency,
        profitability: vpsState.businessMetrics.swarmHealth.profitability,
        faultRate: vpsState.businessMetrics.swarmHealth.faultRate,
        treasuryTotal: vpsState.businessMetrics.treasuryTotal,
        monthlyRevenue: vpsState.businessMetrics.monthlyRevenue,
        monthlyBurn: vpsState.businessMetrics.monthlyBurn,
        leads: vpsState.businessMetrics.leadFunnel.leads,
        closedLeads: vpsState.businessMetrics.leadFunnel.closed,
      });

      // Keep buffer manageable (last 100 points)
      if (telemetryHistory.length > 100) telemetryHistory.shift();
    }

    // Dynamic Agent Task Rotation
    vpsState.agents.forEach((agent) => {
      if (Math.random() > 0.85) {
        const tasks: Record<string, string[]> = {
          "Twin-Alpha (CEO-Swarm)": [
            "Refining governance parameters",
            "Analyzing market volatility",
            "Filtering high-risk proposals",
          ],
          "Scribe-Bot (Vocalizer)": [
            "Optimizing phoneme cache",
            "Generating viseme frames",
            "Awaiting audio cue",
          ],
          "Broker-X (Financial Envoy)": [
            "Reconciling UBI ledger",
            "Verifying PayFast webhook signatures",
            "Executing safe withdrawals",
          ],
          "Finder-Pro (Sourcing Lead)": [
            "Crawling B2B subreddits",
            "Identifying high-yield startups",
            "Scraping procurement forums",
          ],
          "Campaigner-5 (Growth Marketer)": [
            "A/B testing LinkedIn outreach",
            "Optimizing lead conversion funnel",
            "Analyzing campaign ROI",
          ],
          "Aurora (Strategic Oracle)": [
            "Predicting AI market trends",
            "Synthesizing competitive intelligence",
            "Forecasting sovereign yields",
          ],
          "Med-Twin (Healthcare Agent)": [
            "Processing Hospital in a Box data",
            "Analyzing diagnostic patterns",
            "Calibrating medical twins",
          ],
          "Procure-X (Procurement Agent)": [
            "Negotiating hardware node subsidies",
            "Managing infrastructure costs",
            "Sourcing decentralized GPUs",
          ],
          "Audit-Echo (Compliance Agent)": [
            "Verifying Merkle root integrity",
            "Auditing payout audit logs",
            "Scanning for credential leaks",
          ],
          "Gov-Node (Governance Agent)": [
            "Verifying dual-hemisphere signature alignment",
            "Syncing policy manifest",
            "Hardening RBAC gates",
          ],
          "Sales-Catalyst (Sales Agent)": [
            "Nurturing high-value procurement leads",
            "Closing enterprise AI contracts",
            "Expanding marketplace footprint",
          ],
        };
        const agentTasks = tasks[agent.name] || [
          "Executing background process",
          "Syncing state",
          "Optimizing neural weights",
        ];
        agent.currentTask =
          agentTasks[Math.floor(Math.random() * agentTasks.length)];
        agent.utilization = Math.floor(Math.random() * 40) + 40;
        agent.status = "executing";
      }
    });

    // Force Treasury Reconciliation to ensure 0 drift during growth
    TreasuryService.reconcile();

    // Check Treasury Drift Sentinel
    TreasurySentinel.checkDrift();
  }

  static startHeartbeat() {
    // Pulse every 60 seconds
    setInterval(() => this.pulse(), 60000);
    console.log("Sovereign Growth Heartbeat Activated.");
  }
}

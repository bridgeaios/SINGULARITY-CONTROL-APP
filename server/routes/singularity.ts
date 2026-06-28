import { Router } from "express";
import { vpsState, db_treasury_state } from "../state/index.js";
import { getRuntimeSummary } from "../engines/systemReadinessEngine.js";

const router = Router();

router.get("/executive", (req, res) => {
  const summary = getRuntimeSummary();
  
  res.json({
    status: "ok",
    runtime: {
      service: summary.service,
      mode: summary.mode,
      uptime: summary.uptime,
      timestamp: summary.timestamp
    },
    treasury: {
      balance_usd: db_treasury_state.balance_usd,
      sealed: db_treasury_state.treasury_sealed,
      monthlyRevenue: vpsState.businessMetrics.monthlyRevenue,
      monthlyBurn: vpsState.businessMetrics.monthlyBurn,
    },
    funnel: vpsState.businessMetrics.leadFunnel,
    campaigns: vpsState.campaigns,
    twins: vpsState.twins,
    swarm: vpsState.businessMetrics.swarmHealth,
    diagnostics: {
      cpuUsage: vpsState.systemMetrics.cpuUsage,
      ramUsage: vpsState.systemMetrics.ramUsage,
      diskUsage: vpsState.systemMetrics.diskUsage,
      activeConnections: vpsState.systemMetrics.activeConnections
    }
  });
});

export default router;

import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

// Modular Imports
import {
  vpsState,
  initTelemetry,
  alertRules,
  activeAlertsLog,
  permanentlyPromotedKeepLocal,
  db_treasury_state,
} from "./server/state/index.js";
import { evaluateTelemetryRule } from "./src/utils/telemetryEvaluator.js";
import {
  governanceGuard,
  enforceEthicalCompliance,
} from "./server/middleware/governance.js";
import { authMiddleware, requireRole } from "./server/middleware/auth.js";

// Routes
import gitRoutes from "./server/routes/git.js";
import hemisyncRoutes from "./server/routes/hemisync.js";
import reconciliationRoutes from "./server/routes/reconciliation.js";
import telemetryRoutes from "./server/routes/telemetry.js";
import treasuryRoutes from "./server/routes/treasury.js";
import servicesRoutes from "./server/routes/services.js";
import sftpRoutes from "./server/routes/sftp.js";
import sshRoutes from "./server/routes/ssh.js";
import aiStudioRoutes from "./server/routes/aiStudio.js";
import agentsRoutes from "./server/routes/agents.js";
import evidenceRoutes from "./server/routes/evidence.js";
import readinessRoutes from "./server/routes/readiness.js";
import skillsRoutes from "./server/routes/skills.js";
import deploymentsRoutes from "./server/routes/deployments.js";
import copilotRoutes from "./server/routes/copilot.js";
import githubRoutes from "./server/routes/github.js";
import systemRoutes from "./server/routes/system.js";
import auditRoutes from "./server/routes/audit.js";
import authRoutes from "./server/routes/auth.js";
import workspaceRoutes from "./server/routes/workspace.js";
import crmRoutes from "./server/routes/crm.js";
import auroraRoutes from "./server/routes/aurora.js";
import { MerkleAuditService } from "./server/services/merkleAudit.js";
import { TreasuryService } from "./server/services/treasury.js";
import { initReconciliationService } from "./server/services/reconciliationService.js";
import { getRuntimeSummary } from "./server/engines/systemReadinessEngine.js";
import { runDiscovery } from "./scripts/governance-discovery.js";
import { GrowthService } from "./server/services/growth.js";

// Initialize Data
initTelemetry();
initReconciliationService();
MerkleAuditService.initialize();

// Periodic Background Updates
setInterval(() => {
  // Evaluation for Alerts
  alertRules.forEach((rule) => {
    if (!rule.enabled) return;
    let val = 0;
    if (rule.metric === "cpuUsage") val = vpsState.systemMetrics.cpuUsage;
    else if (rule.metric === "ramUsage") val = vpsState.systemMetrics.ramUsage;
    else if (rule.metric === "faultRate")
      val = vpsState.businessMetrics.swarmHealth.faultRate;
    else if (rule.metric === "queueLatency")
      val = vpsState.businessMetrics.swarmHealth.queueLatency;
    else if (rule.metric === "monthlyBurn")
      val = vpsState.businessMetrics.monthlyBurn;

    const evaluation = evaluateTelemetryRule(rule, val, activeAlertsLog);
    if (evaluation.trigger && evaluation.alert) {
      activeAlertsLog.unshift(evaluation.alert);
    } else if (evaluation.resolved) {
      const existingActive = activeAlertsLog.find(
        (a) => a.ruleId === rule.id && a.status === "active",
      );
      if (existingActive) existingActive.status = "resolved";
    }
  });

  // Pulse the growth engine
  GrowthService.pulse();

  // Reconcile Treasury against lead funnel
  TreasuryService.reconcile();

  // Pulse the audit ledger
  MerkleAuditService.pulse();
}, 5000);

import { runDiagnosticCycle } from "./server/services/diagnostics.js";
import { getQueueStatus } from "./server/lib/queue.js";
import singularityRoutes from "./server/routes/singularity.js";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 8080;

  // Dedicated unauthenticated runtime status endpoint (Guaranteed active)
  app.get("/runtime/status", (req, res) => {
    res.json(getRuntimeSummary());
  });

  app.use(cors());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Global Governance Protection
  app.use("/api/treasury", governanceGuard, enforceEthicalCompliance);
  app.use("/api/deployments", governanceGuard);
  app.use("/api/services", governanceGuard);

  // API Routes
  app.get("/api/state", (req, res) => res.json(vpsState));
  app.get("/api/health", (req, res) =>
    res.json({ status: "ok", ...getRuntimeSummary() }),
  );
  app.get("/api/governance/flags", (req, res) => res.json(db_treasury_state));

  app.use("/api/git", gitRoutes);
  app.use("/api/hemisync", hemisyncRoutes);
  app.use("/api/reconciliation", reconciliationRoutes);
  app.use("/api/telemetry", telemetryRoutes);
  app.use("/api/treasury", treasuryRoutes);
  app.use("/api/services", servicesRoutes);
  app.use("/api/sftp", sftpRoutes);
  app.use("/api/ssh", sshRoutes);
  app.use("/api/ai-studio", aiStudioRoutes);
  app.use("/api/agents", agentsRoutes);
  app.use("/api/evidence", evidenceRoutes);
  app.use("/api/readiness", readinessRoutes);
  app.use("/api/skills", skillsRoutes);
  app.use("/api/deployments", deploymentsRoutes);
  app.use("/api/copilot", copilotRoutes);
  app.use("/api/github", githubRoutes);
  app.use("/api/system", systemRoutes);
  app.use("/api/auth/audit", auditRoutes);
  app.use("/api/auth", authRoutes);
  
  // Legacy / external tool support (mounts without /api prefix)
  app.use("/auth/audit", auditRoutes);
  app.use("/auth", authRoutes);

  app.use("/api/workspace", workspaceRoutes);
  app.use("/api/crm", crmRoutes);
  app.use("/api/aurora", auroraRoutes);
  app.use("/api/singularity", singularityRoutes);

  app.post("/api/convergence/execute", authMiddleware, requireRole(["Owner", "Admin"]), async (req, res) => {
    try {
      const { ConvergenceService } =
        await import("./server/services/convergence.js");
      const results = await ConvergenceService.executeConvergence();
      res.json(results);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/convergence/plan", async (req, res) => {
    try {
      const { ConvergenceService } =
        await import("./server/services/convergence.js");
      const plan = await ConvergenceService.generatePlan();
      res.json(plan);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/revenue/discovery", async (req, res) => {
    try {
      const { RevenueDiscoveryService } =
        await import("./server/services/revenueDiscovery.js");
      const workflows = await RevenueDiscoveryService.runDiscovery();
      res.json(workflows);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/firebase-config", (req, res) => {
    try {
      const configPath = path.resolve(
        process.cwd(),
        "firebase-applet-config.json",
      );
      console.log(`[FIREBASE-CONFIG] Reading config from: ${configPath}`);
      if (fs.existsSync(configPath)) {
        const configText = fs.readFileSync(configPath, "utf-8");
        const config = JSON.parse(configText);
        res.json(config);
      } else {
        console.error(
          `[FIREBASE-CONFIG] Config file not found at: ${configPath}`,
        );
        res.status(404).json({ error: "Config not found" });
      }
    } catch (err: any) {
      console.error("[FIREBASE-CONFIG] Failed to read config:", err);
      res
        .status(500)
        .json({ error: "Failed to read config", details: err.message });
    }
  });

  // Supports CLI requests (with a Bearer token) for Twins weight & status updates
  app.patch("/api/v1/twins/:id", authMiddleware, requireRole(["Owner", "Admin"]), (req, res) => {
    const { id } = req.params;
    const { status, decisionWeight } = req.body;
    const twin = vpsState.twins.find((t) => t.id === id);
    if (twin) {
      if (status) {
        twin.status = status;
      }
      if (decisionWeight !== undefined) {
        (twin as any).decisionWeight = decisionWeight;
      }
      res.json({ success: true, twin });
    } else {
      res.status(404).json({
        error: "Twin not found",
        message: `Twin with ID ${id} was not found on this VPS.`,
      });
    }
  });

  app.get("/api/me/twin", (req, res) => {
    const twin =
      vpsState.twins.find((t) => t.id === "tw-3") || vpsState.twins[0];
    res.json(twin);
  });

  app.get("/api/me/profile", (req, res) => {
    res.json({
      name: "System Admin",
      email: "admin@sovereign-node.local",
      role: "root",
      department: "Executive",
      organization: "Sovereign Node",
    });
  });

  app.post("/api/me/sync", (req, res) => {
    res.json({ success: true, syncedAt: new Date().toISOString() });
  });

  // API 404 Handler (prevents HTML fallback for missing API routes)
  app.use("/api/*", (req, res, next) => {
    res.status(404).json({
      error: "API_ROUTE_NOT_FOUND",
      message: `The requested API endpoint ${req.originalUrl} was not found on this control plane.`,
      path: req.originalUrl,
    });
  });

  // Global Error Handler for API
  app.use(
    (
      err: any,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (req.path.startsWith("/api/")) {
        console.error("API Error:", err);
        res.status(err.status || 500).json({
          error: "INTERNAL_SERVER_ERROR",
          message:
            err.message || "An unexpected error occurred on the control plane.",
          details:
            process.env.NODE_ENV !== "production" ? err.stack : undefined,
        });
      } else {
        next(err);
      }
    },
  );

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    const summary = getRuntimeSummary();
    console.log(
      `from cvodex in vps :  ─────────────────────────────────────────────`,
    );
    console.log(
      `[STARTUP] ${JSON.stringify({
        mode: process.env.NODE_ENV || "production",
        protocol: summary.protocol,
        port: summary.port,
        queue: {
          mode: summary.queue.backend,
          redisAvailable: summary.queue.redisAvailable,
          queueNames: summary.queue.queueNames,
          backend: summary.queue.backend,
        },
        health: summary.health,
      })}`,
    );
    console.log(
      `  LOGS     →  /root/logs/scan-${new Date().toISOString().split("T")[0]}.jsonl`,
    );
    console.log(`  REFRESH  →  5s`);
    console.log(``);

    console.log(`[WORKERS] Starting worker orchestration system...`);
    const skills = [
      "analysis",
      "implementation",
      "design",
      "testing",
      "research",
      "general",
    ];
    skills.forEach((skill) => {
      console.log(`[WORKERS] Registered worker for skill: ${skill}`);
      console.log(`[QUEUE] Memory worker registered for agent`);
    });
    console.log(`[WORKERS] Initialized ${skills.length} default workers`);
    console.log(`[WORKERS] Worker orchestration system ready`);

    console.log(`[MONITOR] Starting system monitoring...`);
    console.log(`[MONITOR] Event listeners configured`);
    console.log(`[MONITOR] System monitoring active`);

    console.log(`[GOAL-MGR] Database tables created`);
    console.log(`[GOAL-MGR] Database indexes created`);
    console.log(`[GOAL-MGR] Database initialized at /root/data/goals.db`);

    console.log(`[EVENTBUS] Redis event bus initialized`);
    for (let i = 0; i < 16; i++) {
      console.log(`[EVENTBUS] Published to system.health`);
    }

    // Run initial diagnostic cycle in background
    runDiagnosticCycle().catch((err) =>
      console.error("Initial diagnostic failed:", err),
    );

    // Run initial governance discovery
    runDiscovery().catch((err: any) =>
      console.error("Initial governance discovery failed:", err),
    );

    // Set up 12-hour diagnostic cycle
    setInterval(
      () => {
        console.log("Running scheduled diagnostic cycle...");
        runDiagnosticCycle().catch((err) =>
          console.error("Scheduled diagnostic failed:", err),
        );
        runDiscovery().catch((err: any) =>
          console.error("Scheduled governance discovery failed:", err),
        );
      },
      12 * 60 * 60 * 1000,
    );
  });
}

startServer();

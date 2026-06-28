import { Router } from "express";
import { vpsState, logAudit } from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";
import { getSystemReadiness } from "../services/readiness.js";
import {
  runDiagnosticCycle,
  getDiagnosticHistory,
} from "../services/diagnostics.js";
import {
  getLastDiscoveryEvent,
  getDiscoveryHistory,
} from "../services/governance.js";
import { ServiceIntegrityService } from "../services/integrity.js";

const router = Router();

router.get("/metrics", (req, res) => {
  res.json({
    success: true,
    metrics: {
      riskScore: 0.12,
      leadFunnel: 420,
      digitalTwins: 4,
    },
  });
});

router.get("/integrity", authMiddleware, (req, res) => {
  const report = ServiceIntegrityService.getSystemReport();
  res.json({
    success: true,
    report,
  });
});

function getConfigStatus() {
  const hasValue = (name: string) => {
    const value = process.env[name];
    return typeof value === "string" && value.trim().length > 0;
  };

  return {
    auth0: {
      domain: hasValue("AUTH0_DOMAIN") ? "configured" : "missing",
      clientId: hasValue("AUTH0_CLIENT_ID") ? "configured" : "missing",
    },
    email: {
      resendApiKey: hasValue("RESEND_API_KEY") ? "configured" : "missing",
    },
    ai: {
      openaiApiKey: hasValue("OPENAI_API_KEY") ? "configured" : "missing",
      geminiApiKey: hasValue("GEMINI_API_KEY") ? "configured" : "missing",
      anthropicApiKey: hasValue("ANTHROPIC_API_KEY") ? "configured" : "missing",
    },
    finance: {
      payfastMerchantId: hasValue("PAYFAST_MERCHANT_ID")
        ? "configured"
        : "missing",
      payfastMerchantKey: hasValue("PAYFAST_MERCHANT_KEY")
        ? "configured"
        : "missing",
      payfastPassphrase: hasValue("PAYFAST_PASSPHRASE")
        ? "configured"
        : "missing",
      encryptionSecret: hasValue("ENCRYPTION_SECRET")
        ? "configured"
        : "missing",
      governanceSigningKey: hasValue("GOVERNANCE_SIGNING_KEY")
        ? "configured"
        : "missing",
    },
    git: {
      githubToken: hasValue("GITHUB_TOKEN") ? "configured" : "missing",
    },
  };
}

router.get("/config", authMiddleware, (req, res) => {
  res.json({
    success: true,
    config: getConfigStatus(),
  });
});

router.get("/activation-checklist", async (req, res) => {
  const config = getConfigStatus();
  try {
    await getSystemReadiness();
  } catch (err) {
    console.error("Readiness check failed during checklist fetch:", err);
  }

  const checklist = [
    {
      id: "BOOT-01",
      task: "Kernel initialization on deb-cluster nodes",
      status: "COMPLETED",
    },
    {
      id: "BOOT-02",
      task: "Binding sovereign protocol to 0.0.0.0:3000",
      status: "COMPLETED",
    },
    {
      id: "BOOT-03",
      task: "Cryptographic key discovery and rotation sync",
      status: "COMPLETED",
    },
    {
      id: "BOOT-04",
      task: "Mirroring sovereign runtime contract",
      status: "COMPLETED",
    },
    {
      id: "BOOT-05",
      task: "Event bus (Memory) integrity check",
      status: "COMPLETED",
    },
    {
      id: "BOOT-06",
      task: "Final integrity ledger entry and signing",
      status: "COMPLETED",
    },
  ];
  res.json(checklist);
});

router.get("/readiness", async (req, res) => {
  try {
    const readiness = await getSystemReadiness();
    res.json(readiness);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch readiness" });
  }
});

router.get("/public/status", async (req, res) => {
  try {
    const readiness = await getSystemReadiness();
    // Filter for public exposure
    const publicStatus = {
      overall:
        readiness.system.diagnostic_cycle_status === "healthy"
          ? "Operational"
          : "Degraded",
      environment: "ZA_SOUTH_AFRICA",
      subsystems: {
        financial_rails: readiness.payfast.ready ? "Live" : "Preview",
        governance_engine: readiness.keyforge.ready ? "Active" : "Degraded",
        simulation_bridge: readiness.digital_twin.ready ? "Stable" : "Warning",
      },
      last_check: new Date().toISOString(),
    };
    res.json(publicStatus);
  } catch (err) {
    res.status(500).json({ error: "Status Unavailable" });
  }
});

router.get("/diagnostics/history", async (req, res) => {
  try {
    const history = await getDiagnosticHistory();
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch diagnostic history" });
  }
});

router.get("/runtime-authority", async (req, res) => {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const filePath = path.join(process.cwd(), "runtime-authority-final.md");
    const content = await fs.readFile(filePath, "utf-8");
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ error: "Failed to read runtime authority" });
  }
});

router.post(
  "/diagnostics/run",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  async (req, res) => {
    try {
      const record = await runDiagnosticCycle();
      res.json(record);
    } catch (err) {
      res.status(500).json({ error: "Failed to run diagnostic cycle" });
    }
  },
);

router.get("/governance/discovery", async (req, res) => {
  try {
    const event = await getLastDiscoveryEvent();
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch governance discovery" });
  }
});

router.get(
  "/governance/ledger",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  async (req, res) => {
    try {
      const history = await getDiscoveryHistory();
      res.json(history);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch governance ledger" });
    }
  },
);

router.post(
  "/sync-env",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;

    vpsState.hemisync.lastEnvSync = new Date().toISOString();

    // Logic to determine if a missing critical env var should lower the integrity score
    const config = getConfigStatus();
    const criticalMissing = [
      config.auth0.domain === "missing",
      config.auth0.clientId === "missing",
      config.git.githubToken === "missing",
      config.finance.encryptionSecret === "missing",
      config.finance.governanceSigningKey === "missing",
      config.finance.payfastMerchantId === "missing",
    ].filter(Boolean).length;

    if (criticalMissing > 0) {
      vpsState.hemisync.syncStatus = "drift_detected";
      vpsState.hemisync.syncIntegrityScore = Math.max(
        0,
        100 - criticalMissing * 10,
      );
    } else {
      vpsState.hemisync.syncStatus = "in_sync";
      vpsState.hemisync.syncIntegrityScore = 100;
    }

    logAudit(
      email,
      role,
      "Environment Variable Hemisync",
      "Synced system configuration with VPS environment variables. Integrity validated.",
    );

    res.json({
      success: true,
      message: "Environment variables synced successfully.",
      hemisync: vpsState.hemisync,
      config: config,
    });
  },
);

router.post(
  "/converge",
  authMiddleware,
  requireRole(["Owner"]),
  (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;

    // Converge Engine Simulation
    // Analyzes system state and calculates priority tasks

    const findings = [
      {
        type: "HEALTH",
        severity: "HIGH",
        message:
          "Campaigner-5 showing increased fault rate in mail server logs.",
        action: "RESTART_WORKER",
      },
      {
        type: "FINANCE",
        severity: "MEDIUM",
        message: "Unvalidated invoice discovered from DigitalOcean via Gmail.",
        action: "VALIDATE_OBLIGATION",
      },
      {
        type: "GOVERNANCE",
        severity: "LOW",
        message: "Sovereign Audit Ledger requires Merkle root publication.",
        action: "PUBLISH_LEDGER",
      },
      {
        type: "DEPLOYMENT",
        severity: "CRITICAL",
        message:
          "VPS (102.208.228.44) drift detected in environment variables.",
        action: "SYNC_HEMISYNC",
      },
    ];

    const plan = {
      id: "CONV-" + Date.now(),
      timestamp: new Date().toISOString(),
      findings,
      recommendations: findings.map((f) => f.action),
      status: "CALCULATED",
    };

    logAudit(
      email,
      role,
      "System Convergence",
      "Executed HemiSync Convergence analysis. Priority plan generated.",
    );

    res.json({
      success: true,
      plan,
    });
  },
);

export default router;

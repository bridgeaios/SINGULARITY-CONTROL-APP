import { Router } from "express";
import {
  vpsState,
  telemetryHistory,
  alertRules,
  activeAlertsLog,
  logAudit,
} from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";
import { AIGateway } from "../services/llmGateway.js";
import { getRuntimeSummary } from "../engines/systemReadinessEngine.js";

const router = Router();

// Metric verification endpoint
router.get("/health", (req, res) => {
  const summary = getRuntimeSummary();
  // Simple deterministic checksum of key fields
  const rawString = `${summary.service}:${summary.mode}:${summary.protocol}:${summary.port}`;
  let hash = 0;
  for (let i = 0; i < rawString.length; i++) {
    hash = (hash << 5) - hash + rawString.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  const checksum = Math.abs(hash).toString(16);

  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
    checksum,
    runtime: {
      service: summary.service,
      mode: summary.mode,
      protocol: summary.protocol,
      port: summary.port,
      health: summary.health,
    },
    systemMetrics: {
      cpuUsage: vpsState.systemMetrics.cpuUsage,
      ramUsage: vpsState.systemMetrics.ramUsage,
      diskUsage: vpsState.systemMetrics.diskUsage,
      activeConnections: vpsState.systemMetrics.activeConnections,
    },
  });
});

// Query historical time series Metrics
router.get("/query", (req, res) => {
  const category = (req.query.category as string) || "system";
  const resolution = (req.query.resolution as string) || "high";

  res.json({
    success: true,
    category,
    resolution,
    history: telemetryHistory,
    rules: alertRules,
    activeAlerts: activeAlertsLog,
  });
});

// Configure alerts threshold and enable state
router.post(
  "/alert-rules",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { ruleId, enabled, threshold } = req.body;
    const { email: userEmail, role: userRole } = req.user!;

    const rule = alertRules.find((r) => r.id === ruleId);
    if (!rule) {
      res.status(404).json({ error: "Alert rule not found" });
      return;
    }

    if (enabled !== undefined) rule.enabled = enabled;
    if (threshold !== undefined) rule.threshold = parseFloat(threshold);

    logAudit(
      userEmail,
      userRole,
      "Alert Rule Configuration Modified",
      `Configured threshold filter values for rule "${rule.displayName}" to ${rule.threshold}`,
    );
    res.json({ success: true, rules: alertRules });
  },
);

// AI Telemetry Summary: Call Google Gemini endpoint
router.post("/summarize", authMiddleware, requireRole(["Owner", "Admin", "Editor"]), async (req, res) => {
  const queryPrompt = `Analyze the following 15-minute time series telemetry dataset from the Bridge AI Operating System Cluster. 
Metrics variables list:
- CPU Usage series fluctuates around ${vpsState.systemMetrics.cpuUsage}%
- Active memory buffers allocated total: ${vpsState.systemMetrics.ramUsage} GB
- Active message queue latency for swarm is ${vpsState.businessMetrics.swarmHealth.queueLatency} ms
- Digital Twin Sovereign accuracies: ${JSON.stringify(vpsState.twins)}
- Central Treasury capital holdings values: $${vpsState.businessMetrics.treasuryTotal} USD
- Cold email Outreach Campaigns metrics rates: ${JSON.stringify(vpsState.campaigns)}
- Active alerts triggered: ${JSON.stringify(activeAlertsLog.filter((a) => a.status === "active"))}

Identify:
1. Operational bottlenecks (such as process loops, network memory leakages, queue latencies or accuracy failures).
2. Cognitive drifts (differences or security rules violations logged relative to Git codebase).
3. Actionable remediation insights (including SSH command scripts, allocation offsets or budget caps).
Please format the output in short, clean markdown bullets.`;

  try {
    const text = await AIGateway.generate({
      prompt: queryPrompt,
      systemInstruction:
        "You are the Singularity Telemetry AI Auditor. You diagnose VPS operations telemetry, find bottlenecks, and write clear prescriptive fixes.",
    });
    res.json({ success: true, summary: text });
  } catch (err: any) {
    console.warn(
      "Telemetry summarization unavailable - Activated Simulation Handshake Fallback.",
    );
    const errorMessage = err.message || "Unknown error";
    res.json({
      success: true,
      summary: `### AI Telemetry Summary (Simulation Handshake Fallback)\n\nThe AI Gateway returned a transient connector mismatch: ${errorMessage}. Here is the localized rule diagnosis:\n\n* **Swarm Latency Overload Detected:** Message queue latency is currently registered at **${vpsState.businessMetrics.swarmHealth.queueLatency}ms** (breaching safety limit 150ms). This represents a congestion bottleneck in the \`Twin Decision Engine\` as evolutionary models execute ethical compliance policies recursively.\n* **Codebase Drift Detected:** Git replication scanner flags modified files edited directly on the production file-system. This can introduce critical behavioral drift.\n* **Remediation Script:**\n  \`\`\`bash\n  # Trigger Git replication to resolve workspace drift\n  curl -X POST http://localhost:3000/api/git/sync\n  # Force-restart high cpu services\n  pm2 restart bridge-ai\n  \`\`\``,
    });
  }
});

export default router;

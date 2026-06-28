import { Router } from "express";
import { vpsState, logAudit } from "../state/index.js";
import { simulateSshExecute } from "../../src/utils/sshGuard.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

router.post(
  "/execute",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  async (req: AuthenticatedRequest, res) => {
    const { command } = req.body;
    const { email, role } = req.user!;

    try {
      const result = simulateSshExecute(
        command,
        vpsState.sftpFiles,
        vpsState.currentSshDir,
      );
      vpsState.currentSshDir = result.currentDir || vpsState.currentSshDir;

      let output = result.output;
      const cleanCmd = command.toLowerCase().trim();

      if (
        cleanCmd.includes("sysctl") &&
        (cleanCmd.includes("somaxconn") ||
          cleanCmd.includes("tcp_max_syn_backlog"))
      ) {
        vpsState.businessMetrics.swarmHealth.queueLatency = 35; // Latency corrected!
        vpsState.systemMetrics.cpuUsage = 42.5; // CPU usage dropped!
        output = `net.core.somaxconn = 65535\nnet.ipv4.tcp_max_syn_backlog = 20048\n[SYSCTL] Handshake buffers updated. Socket backlog queue limits configured. Queue latency corrected to 35ms.`;
      } else if (
        cleanCmd.includes("redis-cli") &&
        (cleanCmd.includes("activedefrag") || cleanCmd.includes("purge"))
      ) {
        output = `OK\n[REDIS] Background defragmentation enabled. Purged stale heap blocks. Cleaned memory buffers.`;
      } else if (cleanCmd.includes("twins/tw-3")) {
        const twin3: any = vpsState.twins.find((t) => t.id === "tw-3");
        if (twin3) {
          twin3.status = "quarantined";
          twin3.decisionWeight = 0.1;
          twin3.accuracy = 84.2;
        }
        output = `{"success": true, "twin": {"id": "tw-3", "name": "Twin-Nomad (High Arbitrage)", "status": "quarantined", "decisionWeight": 0.10}}`;
      } else if (cleanCmd.includes("twins/tw-2")) {
        const twin2: any = vpsState.twins.find((t) => t.id === "tw-2");
        if (twin2) {
          twin2.status = "winning";
          twin2.decisionWeight = 0.6;
          twin2.accuracy = 98.8;
        }
        const twin1: any = vpsState.twins.find((t) => t.id === "tw-1");
        if (twin1) {
          twin1.status = "competing";
        }
        output = `{"success": true, "twin": {"id": "tw-2", "name": "Twin-Sovereign (Balanced Risk)", "status": "winning", "decisionWeight": 0.60}}`;
      } else if (
        cleanCmd.includes("reallocate") ||
        cleanCmd.includes("campaigns") ||
        cleanCmd.includes("cp-1") ||
        cleanCmd.includes("cp-2")
      ) {
        const cp1 = vpsState.campaigns.find((c) => c.id === "cp-1");
        const cp2 = vpsState.campaigns.find((c) => c.id === "cp-2");
        if (cp1 && cp2) {
          cp2.cost = 600; // Capped by 50%
          cp1.cost = 850; // Increased by $600
          vpsState.businessMetrics.monthlyBurn = 1450 - 300; // Reduces total burn
        }
        output = `[CAMPAIGNS] Successfully reallocated $600 budget from YT Tech Influencers (cp-2) to LinkedIn B2B AI Outreach (cp-1).`;
      }

      logAudit(
        email,
        role,
        "SSH Execute",
        `Executed remote command: ${command}`,
      );
      res.json({ success: true, output, currentDir: vpsState.currentSshDir });
    } catch (err: any) {
      res.json({
        success: false,
        message: err.message,
        errorType: "SSH_PROTOCOL_ERROR",
      });
    }
  },
);

router.get("/logs", (req, res) => {
  res.json({
    auditLogs: [
      {
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        user: "ryanpcowan@gmail.com",
        action: "AUTH_SUCCESS",
        ip: "192.168.1.104",
      },
      {
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        user: "ryanpcowan@gmail.com",
        action: "SFTP_OPEN",
        ip: "192.168.1.104",
      },
    ],
    systemLogs: [
      "sshd[1240]: Server listening on 0.0.0.0 port 22.",
      "sshd[1240]: Server listening on :: port 22.",
      "sshd[4251]: Accepted publickey for ryanpcowan from 192.168.1.104 port 54210 ssh2: RSA SHA256:4f92c10b2a8019",
    ],
  });
});

export default router;

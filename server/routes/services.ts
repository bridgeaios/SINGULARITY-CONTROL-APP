import { Router } from "express";
import { vpsState, logAudit, logGithubAudit } from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

// Services Control Interface
router.post(
  "/:id/control",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { command } = req.body; // "start" | "stop" | "restart"
    const { email, role } = req.user!;

    const service = vpsState.services.find((s) => s.id === id);
    if (!service) {
      res.status(404).json({ error: "Service not found" });
      return;
    }

    if (command === "start") {
      service.status = "running";
      service.cpu = 5;
      service.ram = 120;
      service.lastStart = new Date().toISOString();
      logAudit(
        email,
        role,
        "Service Start",
        `Started service "${service.name}" directly on VPS.`,
      );
    } else if (command === "stop") {
      service.status = "stopped";
      service.cpu = 0;
      service.ram = 0;
      logAudit(
        email,
        role,
        "Service Stop",
        `Stopped service "${service.name}" on VPS.`,
      );
    } else if (command === "restart") {
      service.status = "running";
      service.cpu = 15;
      service.ram = 256;
      service.lastStart = new Date().toISOString();
      logAudit(
        email,
        role,
        "Service Restart",
        `Restarted service "${service.name}" on VPS via direct process signal.`,
      );
    }

    // Trigger Automatic GitHub Reconciliation Check
    // In a real system, this would queue a background job
    logGithubAudit(
      "Automated Reconciliation",
      "bridgeai-governed-commerce",
      "main",
      `RECONCILE_SUCCESS: Service "${service.name}" state changed to ${service.status}. VPS worktree integrity verified.`,
      email,
    );

    res.json({ success: true, service });
  },
);

export default router;

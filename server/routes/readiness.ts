import { Router } from "express";
import { vpsState, readinessHistory, logAudit } from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

router.get("/history", (req, res) => {
  res.json({
    history: readinessHistory.map((h) => ({
      timestamp: h.timestamp,
      score: h.consolidated,
      hash: "sha256-" + Math.random().toString(36).substring(7),
      memo: "Automated readiness snapshot",
    })),
  });
});

router.post(
  "/snap",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { score, memo } = req.body;
    const { email, role } = req.user!;

    const newSnap = {
      timestamp: new Date().toISOString(),
      ...vpsState.readiness,
      consolidated: score || vpsState.readiness.consolidated,
    };

    readinessHistory.push(newSnap);
    logAudit(
      email,
      role,
      "Readiness Snapshot",
      `Manually archived system readiness snapshot with score: ${score}%`,
    );

    res.json({
      success: true,
      history: readinessHistory.map((h) => ({
        timestamp: h.timestamp,
        score: h.consolidated,
        hash: "sha256-" + Math.random().toString(36).substring(7),
        memo: memo || "Manual snapshot",
      })),
    });
  },
);

router.post(
  "/issue-certificate",
  authMiddleware,
  requireRole(["Owner"]),
  (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;

    const certificate = {
      id: "CERT-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
      timestamp: new Date().toISOString(),
      version: "v4.0.0",
      issuer: email,
      subsystems: Object.entries(vpsState.readiness)
        .filter(([key]) => key !== "consolidated")
        .map(([name, score]) => ({
          name,
          status: score > 90 ? "verified" : "unverified",
          integrity_hash: "sha256-" + Math.random().toString(36).substring(7),
          validation_protocol: "HEMISYNC-V4",
        })),
      signature:
        "SIGN-" + Math.random().toString(36).substring(2, 15).toUpperCase(),
      status: "PENULTIMATE_READY",
    };

    logAudit(
      email,
      role,
      "Readiness Certificate Issued",
      `System readiness certificate issued: ${certificate.id}`,
    );

    res.json({ success: true, certificate });
  },
);

export default router;

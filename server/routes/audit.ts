import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { MerkleAuditService } from "../services/merkleAudit.js";

const router = Router();

router.get("/state", (req, res) => {
  res.json(MerkleAuditService.getAuditSummary());
});

router.get("/summary", (req, res) => {
  res.json(MerkleAuditService.getDashboardSummary());
});

router.get("/proof/:hash", (req, res) => {
  const proof = MerkleAuditService.getProof(req.params.hash);
  if (!proof) return res.status(404).json({ error: "Leaf not found" });
  res.json(proof);
});

router.post("/event", authMiddleware, (req, res) => {
  const { action } = req.body;
  const leaf = MerkleAuditService.appendEvent(action || "generic_audit");
  res.json(leaf);
});

export default router;

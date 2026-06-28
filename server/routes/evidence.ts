import { Router } from "express";
import { evidenceBundles, reconciliationDecisions } from "../state/index.js";

const router = Router();

router.get("/bundles", (req, res) => {
  res.json({ bundles: evidenceBundles });
});

router.get("/reconciliations", (req, res) => {
  res.json({ decisions: reconciliationDecisions });
});

export default router;

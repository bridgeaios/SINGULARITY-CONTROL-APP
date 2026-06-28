import { Router } from "express";
import {
  vpsState,
  logAudit,
  db_treasury_approval_queue,
} from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";
import { GmailDiscoveryService } from "../services/gmailDiscovery.js";

const router = Router();

// Gmail search for invoices/bills
router.get(
  "/gmail/discover",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  async (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;

    try {
      const discovered = await GmailDiscoveryService.discoverFinancialItems();

      // Add to the main treasury approval queue if not already there
      discovered.forEach((item) => {
        const exists = db_treasury_approval_queue.find((q) => q.id === item.id);
        if (!exists) {
          db_treasury_approval_queue.unshift({
            id: item.id,
            source: "Gmail",
            type: item.type as any,
            description: item.description,
            amount: item.amount,
            currency: item.currency,
            vendor: item.vendor,
            reference: item.referenceEmail,
            timestamp: new Date().toISOString(),
            status: "PENDING",
            crmLeadId: (item as any).crmLeadId,
          });
        }
      });

      logAudit(
        email,
        role,
        "Gmail Financial Discovery",
        `Sync completed. ${discovered.length} items processed.`,
      );

      res.json({
        success: true,
        items: discovered,
        queueSize: db_treasury_approval_queue.length,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.get(
  "/gmail/obligations",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  async (req: AuthenticatedRequest, res) => {
    res.json({
      success: true,
      obligations: vpsState.businessMetrics.financialObligations,
    });
  },
);

router.get("/treasury/queue", authMiddleware, (req, res) => {
  res.json({
    success: true,
    queue: db_treasury_approval_queue,
  });
});

router.get("/liquidity", authMiddleware, (req, res) => {
  res.json({
    success: true,
    forecast: vpsState.businessMetrics.liquidityForecast,
  });
});

router.post(
  "/validate-obligation",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { id, action } = req.body;
    const { email, role } = req.user!;

    const obligation = vpsState.businessMetrics.financialObligations.find(
      (o) => o.id === id,
    );
    if (!obligation)
      return res.status(404).json({ error: "Obligation not found" });

    if (action === "verify") {
      obligation.status = "Verified";
      logAudit(
        email,
        role,
        "Financial Validation",
        `Verified obligation: ${obligation.description} from ${obligation.vendor}`,
      );
    } else if (action === "reject") {
      obligation.status = "Rejected";
      logAudit(
        email,
        role,
        "Financial Validation",
        `Rejected obligation: ${obligation.description} from ${obligation.vendor}`,
      );
    } else if (action === "schedule") {
      obligation.status = "Scheduled";
      logAudit(
        email,
        role,
        "Financial Validation",
        `Scheduled payment for: ${obligation.description} from ${obligation.vendor}`,
      );
    }

    res.json({ success: true, obligation });
  },
);

export default router;

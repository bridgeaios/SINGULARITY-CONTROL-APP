import { Router } from "express";
import { vpsState } from "../state/index.js";

const router = Router();

router.get("/movement", (req, res) => {
  res.json({
    summary: {
      total_leads: 1250,
      active_opportunities: 42,
      total_value_usd: 840000,
      expected_revenue_30d: 125000,
      conversion_rate: 3.4,
    },
    funnel: [
      { status: "New Leads", count: 450, value: 0, trend: "UP" },
      { status: "Qualified", count: 128, value: 250000, trend: "STABLE" },
      { status: "Nurturing", count: 64, value: 380000, trend: "UP" },
      { status: "Proposals", count: 24, value: 120000, trend: "DOWN" },
      { status: "Negotiations", count: 12, value: 90000, trend: "STABLE" },
      { status: "Won", count: 114, value: 124541, trend: "UP" },
    ],
    recent_activity: [
      {
        id: "act-1",
        type: "STAGE_CHANGE",
        lead: "Quantum Dynamics",
        from: "Ingestion",
        to: "AI Nurturing",
        timestamp: new Date(Date.now() - 300000).toISOString(),
      },
      {
        id: "act-2",
        type: "WON",
        lead: "Nebula Systems",
        value: 12500,
        timestamp: new Date(Date.now() - 1200000).toISOString(),
      },
      {
        id: "act-3",
        type: "STAGE_CHANGE",
        lead: "Solaris Corp",
        from: "Market Reach",
        to: "Lead Ingestion",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "act-4",
        type: "WON",
        lead: "Titan Industries",
        value: 4500,
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
    ],
  });
});

export default router;

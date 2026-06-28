import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import express from "express";
import singularityRouter from "../../server/routes/singularity.js";

// Mock the dependencies
vi.mock("../../server/state/index.js", () => ({
  vpsState: {
    businessMetrics: {
      monthlyRevenue: 5000,
      monthlyBurn: 1000,
      leadFunnel: { top: 100, middle: 50, bottom: 10 },
      swarmHealth: "optimal"
    },
    campaigns: [{ id: "c1", status: "active" }],
    twins: [{ id: "t1", role: "sales" }],
    systemMetrics: {
      cpuUsage: 45,
      ramUsage: 60,
      diskUsage: 30,
      activeConnections: 120
    }
  },
  db_treasury_state: {
    balance_usd: 150000,
    treasury_sealed: false
  }
}));

vi.mock("../../server/engines/systemReadinessEngine.js", () => ({
  getRuntimeSummary: vi.fn(() => ({
    service: "bridge-ai-os",
    mode: "production",
    uptime: 10000,
    timestamp: "2026-06-27T12:00:00Z"
  }))
}));

const app = express();
app.use(express.json());
app.use("/singularity", singularityRouter);

describe("Singularity Router", () => {
  it("GET /singularity/executive should return executive summary", async () => {
    const res = await request(app).get("/singularity/executive");
    
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    
    expect(res.body.runtime).toEqual({
      service: "bridge-ai-os",
      mode: "production",
      uptime: 10000,
      timestamp: "2026-06-27T12:00:00Z"
    });
    
    expect(res.body.treasury).toEqual({
      balance_usd: 150000,
      sealed: false,
      monthlyRevenue: 5000,
      monthlyBurn: 1000
    });
    
    expect(res.body.funnel).toEqual({ top: 100, middle: 50, bottom: 10 });
    expect(res.body.campaigns).toEqual([{ id: "c1", status: "active" }]);
    expect(res.body.twins).toEqual([{ id: "t1", role: "sales" }]);
    expect(res.body.swarm).toBe("optimal");
    expect(res.body.diagnostics).toEqual({
      cpuUsage: 45,
      ramUsage: 60,
      diskUsage: 30,
      activeConnections: 120
    });
  });
});

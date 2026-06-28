import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import express from "express";
import gitRouter from "../../server/routes/git.js";
import { logAudit } from "../../server/state/index.js";

// Mock Authentication
vi.mock("../../server/middleware/auth.js", () => {
  return {
    authMiddleware: (req: any, res: any, next: any) => {
      req.user = { email: "test@bridge.ai", role: "Owner" };
      next();
    },
    requireRole: () => (req: any, res: any, next: any) => next()
  };
});

// Mock State
vi.mock("../../server/state/index.js", () => {
  const mockLogAudit = vi.fn();
  return {
    vpsState: {
      driftFiles: [{ filePath: "src/file1.ts", status: "modified", classification: "NEEDS_MANUAL_REVIEW" }],
      hemisync: {
        syncStatus: "in_sync",
        lastSyncTime: "",
        unresolvedConflicts: 0,
        syncIntegrityScore: 90
      },
      readiness: {
        consolidated: 95
      }
    },
    gitBackups: [],
    gitBackupsSettings: {
      autoBackupEnabled: false,
      intervalHours: 12
    },
    logAudit: mockLogAudit,
    deterministicHeal: vi.fn(),
    generateDriftFiles: vi.fn(() => [{ filePath: "new_file.ts" }])
  };
});

// Mock AIGateway
vi.mock("../../server/services/llmGateway.js", () => {
  return {
    AIGateway: {
      generate: vi.fn().mockResolvedValue(`{"branchName":"feat/test", "commitMessage":"test commit"}`)
    }
  };
});

const app = express();
app.use(express.json());
app.use("/git", gitRouter);

describe("Git Route Handlers", () => {
  it("GET /git/backups returns backups and settings", async () => {
    const res = await request(app).get("/git/backups");
    expect(res.status).toBe(200);
    expect(res.body.backups).toBeDefined();
    expect(res.body.settings).toBeDefined();
  });

  it("POST /git/scheduler updates settings", async () => {
    const res = await request(app)
      .post("/git/scheduler")
      .send({ enabled: true, intervalHours: 24 });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.settings.autoBackupEnabled).toBe(true);
    expect(res.body.settings.intervalHours).toBe(24);
    expect(logAudit).toHaveBeenCalled();
  });

  it("POST /git/generate-commit returns AI generated json", async () => {
    const res = await request(app).post("/git/generate-commit");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.branchName).toBe("feat/test");
    expect(res.body.commitMessage).toBe("test commit");
  });

  it("POST /git/replicate processes backup and resets drift", async () => {
    const res = await request(app)
      .post("/git/replicate")
      .send({ branch: "main", commitMessage: "push it" });
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.backup).toBeDefined();
    expect(res.body.backup.branch).toBe("main");
  });

  it("POST /git/diagnose-drift provides forensic diagnostic report", async () => {
    const res = await request(app).post("/git/diagnose-drift");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.report).toBeDefined();
  });
});

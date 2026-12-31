import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import express from "express";

const verifyIdToken = vi.hoisted(() => vi.fn());
vi.mock("firebase-admin/auth", () => ({ getAuth: () => ({ verifyIdToken }) }));

import { authMiddleware, requireRole } from "../../server/middleware/auth.js";
import { resolveRole } from "../../server/services/firebaseIdentity.js";
import authRoutes from "../../server/routes/auth.js";
import auditRoutes from "../../server/routes/audit.js";
import gitRoutes from "../../server/routes/git.js";
import telemetryRoutes from "../../server/routes/telemetry.js";
import treasuryRoutes from "../../server/routes/treasury.js";
import { alertRules, db_treasury_ledger } from "../../server/state/index.js";

const OWNER = "owner@example.com";
const app = express();
app.use(express.json());
app.get("/owner-only", authMiddleware, requireRole(["Owner"]), (req: any, res) =>
  res.json(req.user),
);
app.use("/auth", authRoutes);
app.use("/audit", auditRoutes);
app.use("/git", gitRoutes);
app.use("/telemetry", telemetryRoutes);
app.use("/treasury", treasuryRoutes);

const signedInAs = (email: string, email_verified = true) =>
  verifyIdToken.mockResolvedValue({ uid: "u1", email, email_verified });

beforeEach(() => {
  vi.stubEnv("AUTH_OWNER_EMAILS", OWNER);
  vi.stubEnv("AUTH_ADMIN_EMAILS", "admin@example.com");
  verifyIdToken.mockReset().mockRejectedValue(new Error("invalid token"));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("authMiddleware", () => {
  it.each(["production", "development", "test", ""])(
    "rejects anonymous requests when NODE_ENV=%j, even with bypass flags",
    async (env) => {
      vi.stubEnv("NODE_ENV", env);
      vi.stubEnv("BRIDGE_DISABLE_AUTH", "1");
      vi.stubEnv("DISABLE_AUTH", "1");
      const res = await request(app).get("/owner-only");
      expect(res.status).toBe(401);
      expect(res.headers["x-sovereign-token"]).toBeUndefined();
    },
  );

  it("ignores identity claimed in request headers", async () => {
    const res = await request(app)
      .get("/owner-only")
      .set("x-user-email", OWNER)
      .set("x-user-role", "Owner");
    expect(res.status).toBe(401);
  });

  it("rejects an invalid token", async () => {
    const res = await request(app)
      .get("/owner-only")
      .set("Authorization", "Bearer forged");
    expect(res.status).toBe(401);
  });

  it("accepts a verified owner and refuses other users", async () => {
    signedInAs(OWNER);
    const get = () =>
      request(app).get("/owner-only").set("Authorization", "Bearer t");
    expect((await get()).body).toMatchObject({ email: OWNER, role: "Owner" });
    signedInAs("someone@example.com");
    expect((await get()).status).toBe(403);
    signedInAs(OWNER, false);
    expect((await get()).status).toBe(403);
  });
});

describe("resolveRole", () => {
  it("maps configured emails and defaults to Viewer", () => {
    expect(resolveRole("OWNER@example.com", true)).toBe("Owner");
    expect(resolveRole("admin@example.com", true)).toBe("Admin");
    expect(resolveRole("admin@example.com", false)).toBe("Viewer");
    expect(resolveRole("other@example.com", true)).toBe("Viewer");
  });
});

describe("sign-in routes", () => {
  it.each(["/auth/login", "/auth/register"])(
    "%s refuses an email without a valid token",
    async (url) => {
      const res = await request(app)
        .post(url)
        .send({ email: OWNER, password: "anything" });
      expect(res.status).toBe(401);
      expect(res.body.token).toBeUndefined();
    },
  );

  it("uses the token's email, not the one in the body", async () => {
    signedInAs("someone@example.com");
    const res = await request(app)
      .post("/auth/login")
      .send({ email: OWNER, token: "t" });
    expect(res.body.user).toEqual({ email: "someone@example.com", role: "Viewer" });
  });

  it("no longer hands out a cookie from the Google callback", async () => {
    const res = await request(app).get("/auth/google/callback");
    expect(res.status).toBe(404);
    expect(res.headers["set-cookie"]).toBeUndefined();
    expect((await request(app).get("/auth/verify")).status).toBe(401);
  });
});

describe("protected actions", () => {
  it.each(["/git/generate-commit", "/telemetry/summarize"])(
    "%s needs more than a Viewer sign-in",
    async (url) => {
      expect((await request(app).post(url)).status).toBe(401);
      signedInAs("someone@example.com");
      const res = await request(app).post(url).set("Authorization", "Bearer t");
      expect(res.status).toBe(403);
    },
  );

  it("only signed-in users can append audit events", async () => {
    expect((await request(app).post("/audit/event").send({})).status).toBe(401);
    signedInAs("someone@example.com");
    const res = await request(app)
      .post("/audit/event")
      .set("Authorization", "Bearer t")
      .send({ action: "TEST" });
    expect(res.status).toBe(200);
  });

  it("does not change treasury or alert state for anonymous callers", async () => {
    const threshold = alertRules[0].threshold;
    expect((await request(app).post("/treasury/unseal")).status).toBe(401);
    expect((await request(app).post("/treasury/unlock-withdrawals")).status).toBe(401);
    const res = await request(app)
      .post("/telemetry/alert-rules")
      .send({ ruleId: alertRules[0].id, threshold: threshold + 1 });
    expect(res.status).toBe(401);
    expect(db_treasury_ledger.isSealed).toBe(true);
    expect(db_treasury_ledger.withdrawalsEnabled).toBe(false);
    expect(alertRules[0].threshold).toBe(threshold);
  });
});

import { describe, it, expect, vi } from "vitest";
import { getRuntimeSummary } from "../../../server/engines/systemReadinessEngine.js";

// Mock the queue implementation since we only want to test the engine
vi.mock("../../../server/lib/queue.js", () => ({
  getQueueStatus: vi.fn(() => ({
    redisAvailable: true,
    queueNames: ["testQueue"],
    backend: "redis"
  }))
}));

describe("System Readiness Engine", () => {
  it("getRuntimeSummary returns correct production format", () => {
    // Preserve old env and restore later
    const originalEnv = process.env.NODE_ENV;
    const originalPort = process.env.PORT;
    process.env.NODE_ENV = "production";
    process.env.PORT = "3011";
    
    const summary = getRuntimeSummary();
    
    expect(summary.service).toBe("god-mode-topology");
    expect(summary.mode).toBe("production");
    expect(summary.protocol).toBe("http");
    expect(summary.port).toBe(3011);
    expect(summary.uptime).toBeGreaterThanOrEqual(0);
    expect(summary.timestamp).toBeDefined();
    
    // CPU and memory fields exist
    expect(summary.cpu).toBeDefined();
    expect(summary.memory).toBeDefined();
    
    // Validates mock queue status integration
    expect(summary.queue.mode).toBe("redis");
    expect(summary.queue.redisAvailable).toBe(true);
    expect(summary.queue.queueNames).toContain("testQueue");
    
    // Health URL logic checks out
    expect(summary.health).toBe("http://localhost:3011/api/health");
    
    // Restore env
    process.env.NODE_ENV = originalEnv;
    process.env.PORT = originalPort;
  });
});

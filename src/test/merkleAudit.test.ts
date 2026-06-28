import { describe, it, expect, vi, beforeEach } from "vitest";
import { MerkleAuditService } from "../../server/services/merkleAudit.js";

describe("Merkle Audit Service", () => {
  // We need to clear leaves for isolation, but it's private static.
  // We can use any cast to clear it.
  beforeEach(() => {
    (MerkleAuditService as any).leaves = [];
  });

  it("initialize bootstraps events", () => {
    MerkleAuditService.initialize();
    const summary = MerkleAuditService.getAuditSummary();
    expect(summary.leafCount).toBe(6);
  });

  it("appendEvent adds an event and computes hash", () => {
    const leaf = MerkleAuditService.appendEvent("test_action");
    expect(leaf.id).toBe(0);
    expect(leaf.action).toBe("test_action");
    expect(leaf.hash).toBeDefined();
    
    const summary = MerkleAuditService.getAuditSummary();
    expect(summary.leafCount).toBe(1);
    expect(summary.latestEvents[0]).toEqual(leaf);
  });

  it("getRoot computes deterministic root", () => {
    expect(MerkleAuditService.getRoot()).toBe("0".repeat(64));
    
    MerkleAuditService.appendEvent("test_action");
    const root1 = MerkleAuditService.getRoot();
    expect(root1).not.toBe("0".repeat(64));
    
    MerkleAuditService.appendEvent("test_action_2");
    const root2 = MerkleAuditService.getRoot();
    expect(root2).not.toBe(root1);
  });

  it("getDashboardSummary calculates accurate stats", () => {
    // Mock date to control time
    const now = new Date("2026-06-27T12:00:00Z");
    vi.useFakeTimers();
    vi.setSystemTime(now);

    MerkleAuditService.appendEvent("action_1");
    
    // Add older events manually
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
    (MerkleAuditService as any).leaves.push({
      id: 1,
      action: "action_2",
      hash: "abc",
      timestamp: twoHoursAgo
    });

    const summary = MerkleAuditService.getDashboardSummary();
    expect(summary.leaf_count).toBe(2);
    expect(summary.leaf_delta_1h).toBe(1);
    expect(summary.leaf_delta_24h).toBe(2);
    expect(summary.action_breakdown).toEqual({ "action_1": 1, "action_2": 1 });
    
    vi.useRealTimers();
  });

  it("getProof returns verified proof if hash found", () => {
    const leaf = MerkleAuditService.appendEvent("test");
    const proof = MerkleAuditService.getProof(leaf.hash);
    expect(proof).toBeDefined();
    expect(proof?.verified).toBe(true);
    expect(proof?.computedRoot).toBe(MerkleAuditService.getRoot());
    
    expect(MerkleAuditService.getProof("nonexistent")).toBeNull();
  });
});

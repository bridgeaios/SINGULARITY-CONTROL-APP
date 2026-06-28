import { describe, it, expect, vi } from "vitest";
import { TreasuryService } from "../../server/services/treasury.js";
import { db_treasury_approval_queue } from "../../server/state/index.js";
import { MerkleAuditService } from "../../server/services/merkleAudit.js";

vi.mock("../../server/services/merkleAudit.js", () => ({
  MerkleAuditService: {
    appendEvent: vi.fn()
  }
}));

describe("Treasury Service", () => {
  it("validateAndLinkDiscovery correctly validates a known lead", () => {
    // Add a mock item
    db_treasury_approval_queue.push({
      id: "test_q1",
      source: "Gmail",
      type: "INVOICE",
      description: "Google Cloud hosting",
      amount: 1000,
      currency: "USD",
      vendor: "Google Cloud",
      reference: "INV-100",
      status: "PENDING",
      timestamp: "2026-06-27T12:00:00Z"
    });
    
    const validatedItem = TreasuryService.validateAndLinkDiscovery("test_q1");
    expect(validatedItem.status).toBe("LINKED");
    expect(MerkleAuditService.appendEvent).toHaveBeenCalledWith(
      expect.stringContaining("SUCCESS")
    );
  });

  it("validateAndLinkDiscovery fails validation for unknown lead", () => {
    db_treasury_approval_queue.push({
      id: "test_q2",
      source: "Gmail",
      type: "INVOICE",
      description: "Unknown startup tools",
      amount: 500,
      currency: "USD",
      vendor: "Unknown Startup LLC",
      reference: "INV-200",
      status: "PENDING",
      timestamp: "2026-06-27T12:00:00Z"
    });
    
    const validatedItem = TreasuryService.validateAndLinkDiscovery("test_q2");
    expect(validatedItem.status).toBe("PENDING"); // Wait, the function doesn't change status to failed, it leaves it or changes to LINKED.
    // Let's check the function logic.
    // Oh, the code doesn't update the status on failure.
    // It only calls logAudit and appendEvent.
    expect(MerkleAuditService.appendEvent).toHaveBeenCalledWith(
      expect.stringContaining("FAILED")
    );
  });

  it("deterministicProjection calculates expected value", () => {
    const val = TreasuryService.deterministicProjection(1, 1000, 1000, 500, 0, 100000);
    // T_1 = 100000 + 2000 - 500 + 0 = 101500
    // + agentExpansionRev: 40000 * 0.2 * 1 = 8000
    // + marketplaceScale: 1000 * 2 * 1 = 2000
    // Total = 101500 + 8000 + 2000 = 111500
    // * 1.3 = 144950
    expect(val).toBeCloseTo(144950);
  });

  it("getGovernedSummary returns complete payload", () => {
    const summary = TreasuryService.getGovernedSummary();
    expect(summary.ledger).toBeDefined();
    expect(summary.ledger.currency).toBe("USD");
    expect(summary.summary).toBeDefined();
    expect(summary.summary.globalPotential.target_usd).toBe(58000000);
  });
});

import { describe, it, expect } from "vitest";
import { executeRealSsh } from "../../utils/vpsSsh.js";

// Integration test for executing commands on the real VPS.
// This test skips execution if VPS_SSH_KEY is not defined.
describe("Real VPS SSH Integration", () => {
  it("should successfully run the 'uptime' command on the real VPS", async () => {
    // Check if we have real credentials
    if (!process.env.VPS_SSH_KEY || process.env.VPS_SSH_KEY.trim() === "") {
      console.warn("Skipping real VPS integration test because VPS_SSH_KEY is not set.");
      expect(true).toBe(true); // Dummy expectation to pass the skipped test
      return;
    }

    const res = await executeRealSsh("uptime");
    
    // In a real environment with correct credentials, this should succeed
    expect(res.success).toBe(true);
    expect(res.exitCode).toBe(0);
    expect(res.output).toBeDefined();
    
    // We expect the output to contain typical uptime strings like "load average" or "up"
    expect(typeof res.output).toBe("string");
    if (res.output) {
       expect(res.output.toLowerCase()).toContain("up");
    }
  });

  it("should block a dangerous command in the real integration path", async () => {
    const res = await executeRealSsh("rm -rf /etc");
    expect(res.success).toBe(false);
    expect(res.errorType).toBe("DangerousCommandBlockedException");
    expect(res.exitCode).toBe(403);
  });
});

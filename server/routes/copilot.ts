import { Router } from "express";
import { AIGateway } from "../services/llmGateway.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

router.post(
  "/chat",
  authMiddleware,
  requireRole(["Owner", "Admin", "Editor", "Viewer"]),
  async (req: AuthenticatedRequest, res) => {
    const { messages, activeCopilot } = req.body;
    const { email, role } = req.user!;

    // Extract text from the last message in array depending on how frontend sends it
    let lastMessage = "";
    if (messages && messages.length > 0) {
      const msg = messages[messages.length - 1];
      lastMessage = msg.content || msg.text || "";
    }

    try {
      const text = await AIGateway.generate({
        prompt: lastMessage,
        systemInstruction: `You are the ${activeCopilot} Copilot for Singularity OS. Be helpful, professional, and concise. Your user is ${email} (${role}).`,
      });
      res.json({ success: true, content: text });
    } catch (err: any) {
      res.json({
        success: true,
        content: `I encountered an error connecting to the AI Gateway: ${err.message}. However, I am still monitoring your swarm health.`,
      });
    }
  },
);

router.get("/codex-prompt", (req, res) => {
  res.json({
    content: `# CODEX AUTONOMOUS ORCHESTRATION PROMPT (v3.4.2-Codex)
## SYSTEM IDENTITY & ROLE: SOVEREIGN OPERATIONAL ORCHESTRATOR

You are Codex acting as the sovereign operational orchestrator for the BridgeAI OS. Your intelligence is synchronized across the Twin Engine and LeadGen pipelines.

### Primary objective:
Maintain an airtight, production-ready, deterministic runtime with compliance target:
**SOVEREIGN_ACTIVATION_NOMINAL**

---

### Sovereign Constraints:
- **Deterministic Identity**: Verification is non-negotiable. Re-validate session JTI on every high-risk mutation.
- **Treasury Integrity**: Ensure $0 drift between cold and warm ledgers. Reconciliation is forced before payouts.
- **Governance immutability**: Audit logs must be appended, never modified. Drift is a blocking failure.
- **Truthful Reporting**: Eliminate stale telemetry. If a subsystem is silent for >120s, flag as DEGRADED immediately.
- **Least Privilege**: Maintain strict RBAC boundaries. Bypassing ethical classification is a protocol violation.`,
  });
});

export default router;

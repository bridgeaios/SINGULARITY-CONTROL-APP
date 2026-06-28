import { Router } from "express";
import { vpsState, logAudit } from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";
import { CrossServiceCoordinator } from "../services/coordinator.js";

const router = Router();

router.get("/operations", (req, res) => {
  const operations = vpsState.agents.map((agent) => ({
    id: agent.id,
    name: agent.name,
    status: agent.status,
    lastRun: new Date(Date.now() - Math.random() * 300000).toLocaleTimeString(),
    latency: (Math.random() * 150 + 40).toFixed(0) + "ms",
    cost: "$" + agent.hourlyCost.toFixed(2),
    successRate: (100 - agent.faultRate).toFixed(1) + "%",
    failureRate: agent.faultRate.toFixed(1) + "%",
    capabilities: agent.capabilities || [],
    tools: agent.tools || [],
    workflows: agent.workflows || [],
    sectors: agent.sectors || [],
    workload: agent.workload || agent.utilization,
    availability:
      agent.availability || (agent.status === "offline" ? "low" : "high"),
    version: agent.version || "v1.0.0",
    dependencies: agent.dependencies || [],
  }));
  res.json({ success: true, agents: operations });
});

router.post(
  "/converge",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req, res) => {
    const result = CrossServiceCoordinator.converge();
    res.json({
      success: true,
      message: "Twin Engine & LeadGen Convergence Successful",
      ...result,
    });
  },
);

router.post(
  "/optimize",
  authMiddleware,
  requireRole(["Owner", "Admin", "Editor"]),
  (req: AuthenticatedRequest, res) => {
    const { agentId, skillId } = req.body;
    const { email, role } = req.user!;

    const agent = vpsState.agents.find((a) => a.id === agentId);
    const skill = vpsState.skills.find((s) => s.id === skillId);

    if (agent && skill) {
      if (!agent.skills.includes(skillId)) {
        agent.skills.push(skillId);
        agent.utilization = Math.min(100, agent.utilization + 10);
        logAudit(
          email,
          role,
          "Swarm Optimization",
          `Assigned cognitive skill "${skill.name}" directly to agent "${agent.name}".`,
        );
      }
    }

    res.json({ success: true, agents: vpsState.agents });
  },
);

export default router;

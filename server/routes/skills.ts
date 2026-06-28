import { Router } from "express";
import { vpsState, logAudit } from "../state/index.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({ skills: vpsState.skills });
});

router.post(
  "/",
  authMiddleware,
  requireRole(["Owner", "Admin", "Editor"]),
  (req: AuthenticatedRequest, res) => {
    const newSkill = req.body;
    const { email, role } = req.user!;
    const skill = {
      ...newSkill,
      id: `sk-${vpsState.skills.length + 1}`,
      version: "1.0.0",
      status: "active",
      performanceScore: 0,
      usageCount: 0,
    };
    vpsState.skills.push(skill);
    logAudit(
      email,
      role,
      "Skill Created",
      `Created new skill "${skill.name}".`,
    );
    res.json({ success: true, skill });
  },
);

router.put(
  "/:id",
  authMiddleware,
  requireRole(["Owner", "Admin", "Editor"]),
  (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const updates = req.body;
    const { email, role } = req.user!;
    const skill = vpsState.skills.find((s) => s.id === id);
    if (skill) {
      Object.assign(skill, updates);
      logAudit(email, role, "Skill Updated", `Updated skill "${skill.name}".`);
      res.json({ success: true, skill });
    } else {
      res.status(404).json({ error: "Skill not found" });
    }
  },
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { email, role } = req.user!;
    const index = vpsState.skills.findIndex((s) => s.id === id);
    if (index !== -1) {
      const skill = vpsState.skills[index];
      vpsState.skills.splice(index, 1);
      logAudit(email, role, "Skill Deleted", `Deleted skill "${skill.name}".`);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Skill not found" });
    }
  },
);

export default router;

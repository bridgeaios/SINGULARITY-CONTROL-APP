import { Router } from "express";
import { MerkleAuditService } from "../services/merkleAudit.js";

const router = Router();

router.post("/register", (req, res) => {
  const { email, name, token, password, isGoogle } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  // Anchor into Merkle Tree
  const leaf = MerkleAuditService.appendEvent("REGISTER");

  res.json({
    success: true,
    token: token || `sovereign_token_${Date.now()}`,
    user: {
      email,
      name,
      role: email === "ryanpcowan@gmail.com" ? "Superadmin" : "User",
    },
    audit: leaf,
  });
});

router.post("/login", (req, res) => {
  const { email, token, password, isGoogle } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  // Anchor into Merkle Tree
  const leaf = MerkleAuditService.appendEvent("LOGIN");

  res.json({
    success: true,
    token: token || `sovereign_token_${Date.now()}`,
    user: {
      email,
      role: email === "ryanpcowan@gmail.com" ? "Superadmin" : "User",
    },
    audit: leaf,
  });
});

router.post("/logout", (req, res) => {
  // Anchor into Merkle Tree
  const leaf = MerkleAuditService.appendEvent("LOGOUT");

  res.json({
    success: true,
    audit: leaf,
  });
});

// Mock/Simulated OAuth endpoints for Google (Legacy fallback)
router.get("/google", (req, res) => {
  res.redirect("/api/auth/google/callback");
});

router.get("/google/callback", (req, res) => {
  const leaf = MerkleAuditService.appendEvent("LOGIN_GOOGLE");
  res.cookie("bridge_token", `sovereign_token_google_${Date.now()}`, {
    httpOnly: false,
  });
  res.redirect("/");
});

router.get("/verify", (req, res) => {
  const leaf = MerkleAuditService.appendEvent("VERIFY");
  res.json({ success: true, valid: true, audit: leaf });
});

export default router;

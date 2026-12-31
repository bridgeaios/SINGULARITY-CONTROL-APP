import { Router, Request, Response } from "express";
import { MerkleAuditService } from "../services/merkleAudit.js";
import { verifyFirebaseToken } from "../services/firebaseIdentity.js";
import { authMiddleware, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// Firebase checks the password or Google sign-in in the browser; the client
// then sends the resulting ID token here, and only that token is trusted.
const signIn =
  (event: "REGISTER" | "LOGIN") => async (req: Request, res: Response) => {
    const identity = await verifyFirebaseToken(req.body?.token);
    if (!identity) {
      return res.status(401).json({ error: "Invalid or missing sign-in token" });
    }

    const audit = MerkleAuditService.appendEvent(event);
    res.json({
      success: true,
      user: { email: identity.email, role: identity.role },
      audit,
    });
  };

router.post("/register", signIn("REGISTER"));
router.post("/login", signIn("LOGIN"));

router.post("/logout", (req, res) => {
  // Anchor into Merkle Tree
  const leaf = MerkleAuditService.appendEvent("LOGOUT");

  res.json({
    success: true,
    audit: leaf,
  });
});

// Old links land on the app, where the real Google sign-in happens.
router.get("/google", (req, res) => {
  res.redirect("/");
});

router.get("/verify", authMiddleware, (req: AuthenticatedRequest, res) => {
  const leaf = MerkleAuditService.appendEvent("VERIFY");
  res.json({ success: true, valid: true, user: req.user, audit: leaf });
});

export default router;

import { Router } from "express";
import { sftpFiles, vpsState, logAudit } from "../state/index.js";
import { getVpsConfig } from "../../src/utils/vpsSsh.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

router.get("/list", (req, res) => {
  res.json({
    files: sftpFiles.map((f) => ({
      path: f.path,
      name: f.path.split("/").pop(),
      size: f.size,
      lastMod: f.lastMod,
    })),
  });
});

router.get("/read", (req, res) => {
  const filePath = req.query.path as string;
  const file = sftpFiles.find((f) => f.path === filePath);
  if (file) {
    res.json({ content: file.content });
  } else {
    res.status(404).json({ error: "File not found" });
  }
});

router.post(
  "/write",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { filePath, content } = req.body;
    const { email, role } = req.user!;

    let file = sftpFiles.find((f) => f.path === filePath);
    const sizeStr = `${content.length} B`;
    const lastModStr = new Date().toISOString();

    if (file) {
      file.content = content;
      file.size = sizeStr;
      file.lastMod = lastModStr;
    } else {
      file = {
        path: filePath,
        content: content,
        size: sizeStr,
        lastMod: lastModStr,
      };
      sftpFiles.push(file);
    }

    // Trigger Codebase Drift if changing specific tracked files directly on VPS
    if (
      filePath.includes("ceo_twin.ts") ||
      filePath.includes("rate_limits.conf")
    ) {
      vpsState.hemisync.syncStatus = "drift_detected";
      vpsState.hemisync.unresolvedConflicts = 2;

      const driftIndex = vpsState.driftFiles.findIndex((df) =>
        df.filePath.includes(filePath.split("/").pop() || ""),
      );
      if (driftIndex !== -1) {
        vpsState.driftFiles[driftIndex].lastModifiedVPS = lastModStr;
        vpsState.driftFiles[driftIndex].lastModifiedGit = new Date(
          Date.now() - 86400000,
        ).toISOString();
      } else {
        vpsState.driftFiles.push({
          filePath: filePath.replace("/opt/bridge-os/", ""),
          status: "modified",
          lastModifiedVPS: lastModStr,
          lastModifiedGit: new Date(Date.now() - 86400000).toISOString(),
          vpsDiff: `@@ -1,5 +1,11 @@\n+ // Hot modifications made direct via sftp client\n${content}`,
        });
      }
    }

    logAudit(
      email,
      role,
      "SFTP Write",
      `Wrote/updated remote system file via SFTP connection: ${filePath}`,
    );
    res.json({ success: true, message: "File written successfully.", file });
  },
);

export default router;

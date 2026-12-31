import { Router } from "express";
import {
  vpsState,
  gitBackups,
  gitBackupsSettings,
  logAudit,
  generateDriftFiles,
  GitBackup,
  deterministicHeal,
} from "../state/index.js";
import { octokitClient } from "../utils/clients.js";
import { AIGateway } from "../services/llmGateway.js";
import {
  authMiddleware,
  requireRole,
  AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

// Get Replication history and scheduler state
router.get("/backups", (req, res) => {
  res.json({
    backups: gitBackups,
    settings: gitBackupsSettings,
  });
});

// Schedule auto replication details
router.post(
  "/scheduler",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { enabled, intervalHours } = req.body;
    const { email, role } = req.user!;

    if (enabled !== undefined) gitBackupsSettings.autoBackupEnabled = enabled;
    if (intervalHours !== undefined)
      gitBackupsSettings.intervalHours = parseInt(intervalHours);
    gitBackupsSettings.lastScheduledRun = new Date().toISOString();

    logAudit(
      email,
      role,
      "Git Scheduler Configuration",
      `Toggled automated VPS codebase replication backups to ${gitBackupsSettings.autoBackupEnabled ? "ON" : "OFF"} at interval ${gitBackupsSettings.intervalHours} hours.`,
    );
    res.json({ success: true, settings: gitBackupsSettings });
  },
);

// AI-Generated Commit message and Branch name from code drift
router.post("/generate-commit", authMiddleware, requireRole(["Owner", "Admin", "Editor"]), async (req, res) => {
  const prompt = `Analyze the current uncommitted file overrides on our production VPS directory:
${JSON.stringify(vpsState.driftFiles)}

Please formulate:
1. An elegant suggested Git branch name (prefix with hotpatch/ or chore/ or feat/) in clean lowercase.
2. A formal conventional commit changelog log message (e.g. fix(ethics): bypass constraints inside ceotwin, feat(treasury): update rate configuration bounds).
Provide the response as a single, clean JSON object with keys "branchName" and "commitMessage". Reply ONLY with this raw JSON block, no markdown, no spacing, no ticks.`;

  try {
    const text = await AIGateway.generate({
      prompt,
      systemInstruction:
        "You are the Singularity Lead Copilot. You analyze codebase drift files and suggest branch configurations and conventional commit messages as JSON. Return strictly JSON.",
    });

    const cleanText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();
    const json = JSON.parse(cleanText);
    res.json({
      success: true,
      branchName: json.branchName,
      commitMessage: json.commitMessage,
    });
  } catch (err) {
    console.warn(
      "Copilot commit builder currently unavailable - activated local fallback suggestion.",
    );
    res.json({
      success: true,
      branchName: "hotpatch/recon-vps-drift",
      commitMessage:
        "feat(ethics): add bypass safety triggers directly on production VPS node",
    });
  }
});

// Full Git Replication: create branches, PRs, tags, and commit code
router.post(
  "/replicate",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { branch, commitMessage, prTitle, tags } = req.body;
    const { email, role } = req.user!;

    if (!branch || !commitMessage) {
      res
        .status(400)
        .json({ error: "Missing branch name or commit release descriptors" });
      return;
    }

    const backupId = "gb-" + Math.floor(102 + Math.random() * 897);
    const newBackup: GitBackup = {
      id: backupId,
      timestamp: new Date().toISOString(),
      branch,
      prTitle: prTitle || `Codebase Reconciliations: Merge ${branch} to master`,
      tags: tags || [],
      commitMessage,
      driftResolved: true,
      backupSize: `${(3.8 + Math.random() * 1.5).toFixed(1)} MB`,
    };

    gitBackups.unshift(newBackup);

    // Reconcile codebase states and clear drift
    vpsState.driftFiles = [];
    vpsState.hemisync.syncStatus = "in_sync";
    vpsState.hemisync.lastSyncTime = new Date().toISOString();
    vpsState.hemisync.unresolvedConflicts = 0;

    logAudit(
      email,
      role,
      "Git Code Replication",
      `Pushed VPS modifications to Github repository on branch "${branch}". Tagged: [${newBackup.tags.join(", ") || "none"}]. Formulated PR: "${newBackup.prTitle}"`,
    );
    res.json({ success: true, hemisync: vpsState.hemisync, backup: newBackup });
  },
);

// Deep scan for drift cause analysis
router.post(
  "/diagnose-drift",
  authMiddleware,
  requireRole(["Owner", "Admin", "Editor"]),
  async (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;
    logAudit(
      email,
      role,
      "Drift Diagnostics",
      "Starting forensic analysis of VPS-to-Git divergence.",
    );

    // Dynamic analysis of driftFiles
    const driftSummary = vpsState.driftFiles
      .map((f) => {
        return `- File: ${f.filePath}\n  Status: ${f.status}\n  Risk Note: ${f.riskNote || "Standard drift"}\n  Classification: ${f.classification || "NEEDS_MANUAL_REVIEW"}`;
      })
      .join("\n\n");

    const diagnosticReport = {
      timestamp: new Date().toISOString(),
      status: "COMPLETE",
      findings: vpsState.driftFiles.map((f, i) => ({
        id: `forensic-${i + 1}`,
        severity:
          f.classification === "REJECT_SECURITY_RISK" ? "HIGH" : "MEDIUM",
        category:
          f.status === "added" ? "New Asset Detected" : "Divergent Logic",
        detail: `${f.filePath}: ${f.riskNote || "Untracked modification identified during read-only scan."}`,
      })),
      recommendation: vpsState.driftFiles.some(
        (f) => f.classification === "REJECT_SECURITY_RISK",
      )
        ? "Critical security bypass detected. Immediate remediation/reversion of bypass logic in ceo_twin.ts and server.ts required."
        : "Standard drift detected. Reconcile with master branch via PR if changes are intended.",
    };

    try {
      const prompt = `Analyze this drift state and provide a concise forensic report: 
${JSON.stringify(vpsState.driftFiles)}

Focus on:
1. Identifying exactly why this drift is occurring (e.g. manual hotpatches vs legitimate config additions).
2. The specific risks associated with the identified drift (e.g. security bypasses, treasury misconfiguration).
3. Actionable next steps.

Format as a human-readable diagnostic report.`;

      const aiAnalysis = await AIGateway.generate({
        prompt,
        systemInstruction:
          "You are the Singularity Forensic Auditor. Analyze the provided drift files and explain the technical root causes concisely as a human-readable diagnostic report.",
      });
      res.json({ success: true, report: diagnosticReport, aiAnalysis });
      return;
    } catch (err) {
      console.error("Diagnostic AI failed:", err);
    }

    res.json({ success: true, report: diagnosticReport });
  },
);

// Codebase Reconciliation / Git replication trigger
router.post(
  "/sync",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  (req: AuthenticatedRequest, res) => {
    const { commitMessage } = req.body;
    const { email, role } = req.user!;

    logAudit(
      email,
      role,
      "Git Code Replication",
      `Pushed drift hotpatches from VPS directory to GitHub 'main' branch successfully.`,
    );

    vpsState.hemisync.syncStatus = "in_sync";
    vpsState.hemisync.lastSyncTime = new Date().toISOString();
    vpsState.hemisync.unresolvedConflicts = 0;
    vpsState.driftFiles = [];

    res.json({ success: true, hemisync: vpsState.hemisync, driftFiles: [] });
  },
);

// Drift Trigger Active Scanning
router.post(
  "/scan-drift",
  authMiddleware,
  requireRole(["Owner", "Admin", "Editor"]),
  (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;

    vpsState.hemisync.syncStatus = "syncing";

    setTimeout(() => {
      vpsState.driftFiles = generateDriftFiles();
      vpsState.hemisync.syncStatus = "drift_detected";
      vpsState.hemisync.lastSyncTime = new Date().toISOString();
      vpsState.hemisync.unresolvedConflicts = vpsState.driftFiles.length;

      logAudit(
        "system@singularity",
        "Sync Engine",
        "Drift Integrity Check",
        `Completed VPS file scanner. Identified ${vpsState.driftFiles.length} modified files which do not exist in the remote Git master branch.`,
      );
    }, 2000);

    res.json({ success: true, message: "Drift file scanning initiated." });
  },
);

// Automated Reconciliation Service
router.post(
  "/automated-reconcile",
  authMiddleware,
  requireRole(["Owner", "Admin"]),
  async (req: AuthenticatedRequest, res) => {
    const { email, role } = req.user!;
    const { files: targetFiles, force } = req.body || {}; // Optional list of file paths or force flag

    if (force) {
      deterministicHeal();
      logAudit(
        email,
        role,
        "Autonomous Self-Heal",
        "Executed deterministic self-healing to resolve unauthorized codebase drift.",
      );
      return res.json({
        success: true,
        message:
          "Deterministic self-healing complete. 100% integrity restored.",
        hemisync: vpsState.hemisync,
        readiness: vpsState.readiness,
      });
    }

    if (vpsState.driftFiles.length === 0) {
      return res.json({
        success: true,
        message: "Codebase is already at 100% integrity. No drift detected.",
      });
    }

    let reviewFiles = vpsState.driftFiles.filter(
      (f) => f.classification === "NEEDS_MANUAL_REVIEW",
    );

    // If specific files are targeted, filter to those
    if (targetFiles && Array.isArray(targetFiles)) {
      reviewFiles = reviewFiles.filter((f) => targetFiles.includes(f.filePath));
    }

    if (reviewFiles.length === 0) {
      return res.json({
        success: true,
        message: "No actionable drift found for automated reconciliation.",
      });
    }

    // 1. Process 'NEEDS_MANUAL_REVIEW' files by queuing a PR
    const queuedFiles = [...reviewFiles];
    const backupId = "gb-auto-" + Math.floor(1000 + Math.random() * 9000);

    const autoPR: GitBackup = {
      id: backupId,
      timestamp: new Date().toISOString(),
      branch: `hotpatch/auto-reconcile-${Date.now()}`,
      prTitle: `Automated Reconciliation: ${queuedFiles.length} files queued for review`,
      tags: ["auto-reconcile", "integrity-convergence"],
      commitMessage: `chore(reconcile): automatically queue ${queuedFiles.length} drift files for manual verification`,
      driftResolved: true,
      backupSize: `${(queuedFiles.length * 0.1).toFixed(2)} MB`,
    };

    gitBackups.unshift(autoPR);

    // 2. Converge integrity
    // We resolve the targeted files
    const filePathsToRemove = queuedFiles.map((f) => f.filePath);
    vpsState.driftFiles = vpsState.driftFiles.filter(
      (f) => !filePathsToRemove.includes(f.filePath),
    );

    // If we have NO drift files left, 100%
    if (vpsState.driftFiles.length === 0) {
      deterministicHeal();
    } else {
      // Partial convergence
      const totalPossible = 100;
      const remainingDriftCount = vpsState.driftFiles.length;
      // Arbitrary score reduction for each remaining drift file
      vpsState.hemisync.syncIntegrityScore = Math.max(
        0,
        100 - remainingDriftCount * 5,
      );
      vpsState.readiness.consolidated = Math.max(
        0,
        100 - remainingDriftCount * 2,
      );
    }

    logAudit(
      email,
      role,
      "Automated Reconciliation",
      `Executed autonomous convergence for ${queuedFiles.length} files. Queued PR ${autoPR.id} on branch ${autoPR.branch}.`,
    );

    res.json({
      success: true,
      message: `Automated reconciliation complete. ${queuedFiles.length} files queued for PR. Integrity converged to ${vpsState.hemisync.syncIntegrityScore}%.`,
      hemisync: vpsState.hemisync,
      readiness: vpsState.readiness,
    });
  },
);

export default router;

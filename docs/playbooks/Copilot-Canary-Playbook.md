# Agent Copilot Civil Service: Canary Playbook

## Objective

Safely deploy initial civil service copilots (`cp-ops`, `cp-treasury`) to production under strict Aurora oversight and Hemisync monitoring.

## Phase 1: Standby to Canary

1. Update `services/codex-copilots.yaml` to set target copilots to \`CANARY\`.
2. Ensure Hemisync Drift Regulator is ACTIVE and monitoring `merkle_drift` on the Sovereign Node.
3. Reload Sovereign OS Manifest.

## Phase 2: Execution Frame Validation

1. Issue 10 synthetic requests to the Treasury Copilot (e.g. \`approve_expense\`).
2. Verify all requests over $1,750 are flagged \`REJECTED\`.
3. Verify Merkle Leaf is generated for every request.
4. Verify execution frame is anchored in the \`SovereignAuditLedger\`.

## Phase 3: Drift Healing

1. Force an anomaly (simulate identity drift).
2. Wait for Ops Copilot to automatically trigger \`hemisync_force_reconcile\`.
3. Verify time-to-reconcile is < 30s.

## Rollback (Global Freeze)

If `merkle_drift` exceeds 1%, or unauthorized financial authorizations are detected:

1. Issue Aurora Signed Global Freeze token.
2. All copilots transition to \`FROZEN\`.
3. Investigate the anomalous Merkle branches via Judicial Replay.

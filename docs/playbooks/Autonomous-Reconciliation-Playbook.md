# Autonomous Reconciliation Playbook

## Context

When Hemisync Drift Regulator detects anomalies in Identity, Cognitive, Treasury, or Merkle state, it engages the Ops Copilot for autonomous reconciliation.

## Process

1. **Drift Detection**: Metric thresholds exceeded (Identity > 5%, Cognitive > 8%).
2. **Trigger**: Hemisync issues \`hemisync_force_reconcile\` request to \`cp-ops\`.
3. **Execution**: Ops Copilot wraps reconciliation in an Execution Frame.
4. **Validation**: Merkle leaf is verified. System state is synced from authoritative ledger.
5. **Restoration**: UI updates to \`STABLE\`.

## Manual Oversight (Aurora)

If autonomous reconciliation fails 3 times consecutively, a mandatory Aurora override is required.

1. Admin triggers \`Force Sync\` from Executive Dashboard.
2. System requires Aurora token to overwrite stale nodes.
3. Post-sync, a Judicial Review replay is initiated on the failed frames to diagnose the root cause.

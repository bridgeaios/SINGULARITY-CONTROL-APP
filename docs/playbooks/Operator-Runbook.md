# Sovereign Node Operator Runbook

## 1. Canary Deployment (`cp-treasury` & `cp-ops`)

**Objective**: Deploy copilots in isolated mode to verify determinism and economic safety.
**Steps**:

1. Verify `services/codex-copilots.yaml` has `status: CANARY` for target copilots.
2. Execute determinism test harness:
   ```bash
   npx tsx scripts/determinism-test.ts
   ```
   **Expected**: `[PASS] Determinism verified across 10 iterations.`
3. Monitor Executive Dashboard. Ensure "Agent Copilot Civil Service" panel shows `cp-treasury` in CANARY state.

## 2. Scale & Promotion

**Objective**: Promote Canary copilots to Active status.
**Steps**:

1. Run Judicial Replay on a sample of Canary frames:
   ```bash
   npx tsx scripts/judicial-replay.ts <FRAME_ID>
   ```
   **Expected**: `[PASS] Judicial Review: Frame <FRAME_ID> is cryptographically valid.`
2. Issue Aurora token for promotion.
3. Update `services/codex-copilots.yaml` -> `status: ACTIVE`.

## 3. Global Freeze (Emergency Rollback)

**Objective**: Instantly halt all autonomous financial and operational actions.
**Steps**:

1. Issue multi-sig Aurora freeze command.
2. API call: `POST /api/admin/aurora/freeze`
3. Verify all copilots in Dashboard reflect `FROZEN` status.
4. Treasury lock engaged.

## 4. Ledger Quarantine & Forensic Replay

**Objective**: Isolate suspect Merkle branches and forensically analyze frame inputs/outputs.
**Steps**:

1. Identify divergent Merkle root via Hemisync Drift Regulator.
2. Quarantine branch: `POST /api/audit/quarantine {"merkleRoot": "<ROOT>"}`
3. Export replay inputs and execute in sandbox:
   ```bash
   npx tsx scripts/judicial-replay.ts <SUSPECT_FRAME_ID>
   ```
4. Await Judicial Court (Aurora + Admin) ruling on manual state overwrite.

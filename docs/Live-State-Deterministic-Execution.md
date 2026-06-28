# LIVE-STATE DETERMINISTIC EXECUTION MAP

## 1. Zero Hidden Effects

All execution paths in the Sovereign Node are strictly functional.
Inputs (Identity + Intent + Parameters) resolve mathematically to deterministic Outputs (State Change + Merkle Hash).

## 2. Core Execution Loop

The `server.ts` setInterval block acts as the prime execution loop:

- Evaluates `alertRules` against `vpsState`.
- Pulses the `GrowthService` and `TreasuryService`.
- Anchors state via `MerkleAuditService.pulse()`.

## 3. Execution Frames

Each run cycle generates a snapshot of the `systemMetrics` and `businessMetrics` and creates a frame of execution. If an agent performs a task, it logs the outcome on the ledger.

## 4. Re-Execution and Proof

Because the logic is deterministic, any auditor can fetch the ledger from `/api/auth/audit`, feed the inputs into a local replica of `v3.4.4-Codex`, and arrive at the exact same final `treasuryState` and `hemisync.syncIntegrityScore`.

## 5. Security Gates

If any non-deterministic code (like random math or unlogged external calls) bypasses the execution framework, the `verify-e2e.js` test suite will fail during deployment, blocking production updates.

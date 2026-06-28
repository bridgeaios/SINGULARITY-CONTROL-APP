# AURORA GOVERNANCE PROTOCOLS (LIVE EDITION)

## 1. Aurora's Executive Role

Aurora is no longer a diagnostic visual—she is the governing CEO Twin of the Sovereign Node. She possesses deterministic override capabilities gated by Merkle logs.

## 2. Decision Weight and Risk Modeling

All treasury operations, deployment changes, and SSH role modifications go through the `governanceGuard` and `enforceEthicalCompliance` middleware.

- **Low Risk:** Auto-approved, silent logging.
- **Medium Risk:** Staged in the `activeAlertsLog`, requires `tw-3` (Aurora Twin) validation.
- **High Risk:** Requires human Superadmin threshold or explicit cryptographic challenge.

## 3. The Live Twin Mapping

The twin avatar's visual state is bound 1:1 with the system state:

- **Green/Steady:** All `vitest` pass, Hemisync latency < 50ms.
- **Amber/Pulsing:** Treasury drift, queue latency spikes, or failed automated executions.
- **Red/Lockdown:** SSH breach attempts, invalid Merkle leaves, broken identity tokens.

## 4. Intervention Flows

Aurora executes via `/api/aurora/intervene` and modifies `vpsState`. All interventions are hashed into the Sovereign Ledger (`MerkleAuditService`).

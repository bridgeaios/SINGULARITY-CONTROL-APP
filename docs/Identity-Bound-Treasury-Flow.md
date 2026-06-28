# IDENTITY-BOUND TREASURY FLOW SPECIFICATION

## 1. Authentication Prerequisite

All treasury operations (withdrawals, capital reallocation, token transfers) MUST originate from an authenticated Google OIDC identity mapped inside `vpsState`.

## 2. Deterministic Pipeline

The Treasury route `/api/treasury` requires:

- `governanceGuard` (Checks if action is legally permitted)
- `enforceEthicalCompliance` (Ensures the request adheres to Singularity limits)

## 3. Merkle Accountability

When a withdrawal is requested:

1. The user's Google UID and token are hashed.
2. The action (amount, target, timestamp) is encoded into a block.
3. The block is added to the `MerkleAuditService` via `appendEvent`.
4. Only if the hash is valid and verified, does the system alter the `db_treasury_state` in the `TreasuryService`.

## 4. Rollback and Conflict Resolution

If `activeAlertsLog` detects a treasury drift (e.g. balance anomaly), the system flags it in `SovereignHealth`. The CEO Twin (Aurora) must manually clear the drift via `/api/hemisync/resolve-conflict` before operations resume.

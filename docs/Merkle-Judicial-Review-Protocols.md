# THE MERKLE JUDICIAL REVIEW PROTOCOLS

## 1. The Immutability Principle

The `MerkleAuditService` is the highest court of the Sovereign OS. It is a cryptographic chain of evidence that cannot be altered, forged, or deleted, even by the Aurora CEO Twin or the Superadmin.

## 2. The Anatomy of an Evidence Block

Every action generates a leaf containing:

- `timestamp`: UTC exact to the millisecond.
- `actorId`: The verified OIDC token or Agent ID.
- `intent`: The parsed intent (e.g., `WITHDRAW_TREASURY`, `UPGRADE_MODEL`).
- `state_before`: The hash of the system state prior to execution.
- `state_after`: The hash of the system state post-execution.

## 3. The Replay Engine (Judicial Review)

Any audit or governance dispute triggers a Judicial Review.

1. The execution frame is pulled from the Qdrant index and the Merkle ledger.
2. The Deterministic Execution Engine replays the identical inputs in an isolated sandbox.
3. If the resulting state matches `state_after`, the action is legally verified.

## 4. Conflict Resolution and Rollback

If `verify-e2e.js` or the Judicial Review detects a drift (where the live state does not match the cryptographic proof), the system halts. Aurora must authorize a state rollback to the last verified Merkle root, discarding the corrupted execution frames.

# DETERMINISTIC EXECUTION MAP (PRODUCTION EDITION)

## 1. Strict Functional Pipelines

All execution in the Sovereign OS follows a pure functional approach. Given identical inputs (State + Action + Identity), the outputs (New State + Merkle Hash) must always be identical.

## 2. Production Runtime Constraints

With `NODE_ENV=production` active:

- Asset serving is strictly bound to pre-compiled `dist` static files.
- The backend operates exclusively from a bundled `server.cjs` via `pm2` / node.
- No dynamic re-compilation or hot-module replacement is permitted.

## 3. The Execution Sequence

1. **Request Ingress**: Verified via OIDC and RBAC.
2. **Intent Parsing**: Passed through Gemini/Local Regex (Dual-Channel).
3. **Treasury Guard**: Verified against live `monthlyBurn` limits.
4. **Action Dispatch**: Route to relevant sub-system (Agent Swarm, Bank, etc.).
5. **State Mutation**: Apply state changes synchronously.
6. **Merkle Anchor**: Hash the transaction and block into the `MerkleAuditService`.

## 4. Replay and Forensics

The memory of the system is stored in Qdrant (42,510 vectors). At any point, Aurora or a Superadmin can trace the deterministic decision path of an agent and replay the execution frame accurately.

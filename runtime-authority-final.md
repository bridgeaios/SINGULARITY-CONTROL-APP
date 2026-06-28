# Runtime Authority & Governance Model

**One-line takeaway**: Runtime authority = verified identity (Google OIDC/Firebase) + written rules (Codex) + governor approval (Aurora) + cryptographic proof (Merkle Ledger) — all working together so actions are allowed, auditable, and reversible.

### Current Truth

- **Authoritative Production Surface**: `server.js` running on port `3011` is the authoritative production execution surface.
- **Non-Authoritative Build Path**: The `server.ts` / `src/*` / `esbuild` path is non-authoritative and currently broken. Treat any repair of the React/build pipeline as a separate future project, not part of runtime governance.
- **Governed Startup**: Operators must use `npm run start:governed` and `npm run pm2:start:governed`.
- **Authoritative Manifest**: `infra/pm2.config.cjs` is the ONLY authoritative PM2 manifest. Do not use legacy full-system PM2 manifests.

### Authority Comparison

| **Attribute** | **Technical Narrative** | **Plain English Version** |
|---|---|---|
| **What grants authority** | Identity (Google OIDC/Firebase), Codex documents, Aurora tokens, service manifests, Merkle-anchored execution frames. | **Who can act**: a verified person, the written rules, the governor AI, and the system’s signed records. |
| **How actions are approved** | Preflight policy checks, capability bounds, Aurora approval for high-risk actions, Execution Frame creation, Merkle commit. | **How changes are allowed**: checks against rules, limits on what each worker can do, boss AI signs big moves, and every action is stamped into the audit log. |
| **Proof and audit** | Deterministic replayability, Merkle ledger anchors, Judicial Replay harness, forensic exports. | **How we prove it happened**: every action can be replayed exactly the same and has a cryptographic receipt you can check. |
| **Enforcement and rollback** | Hemisync drift regulator, Aurora overrides, ledger quarantine, replayed rollbacks. | **How we fix mistakes**: an automatic healer watches for drift, the governor can freeze or reverse things, and suspect records are isolated for review. |
| **Delegation and revocation** | Scoped Aurora tokens, capability manifests, Merkle-anchored revocations. | **Giving and taking away rights**: short-lived signed tokens let others act; the governor can revoke them and it’s recorded forever. |

### Operator Checklist

When reviewing actions or diagnosing issues, operators MUST check:

1. **Identity**: Is the Google/Firebase token valid?
2. **Policy**: Does the action match the Codex and the service manifest?
3. **Audit**: Is there a Merkle leaf and can the frame be replayed?
4. **Stability**: Has Hemisync flagged drift or triggered reconciliation?
5. **Governance**: If Aurora intervened, is the override Merkle-anchored and justified?

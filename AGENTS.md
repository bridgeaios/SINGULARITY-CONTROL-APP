# Agent Instructions & Operating Rules

## Runtime Authority & Governance Model

**One-line takeaway**: Runtime authority = verified identity (Google OIDC/Firebase) + written rules (Codex) + governor approval (Aurora) + cryptographic proof (Merkle Ledger) — all working together so actions are allowed, auditable, and reversible.

### Authority Comparison

| **Attribute**                 | **Technical Narrative**                                                                                                     | **Plain English Version**                                                                                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What grants authority**     | Identity (Google OIDC/Firebase), Codex documents, Aurora tokens, service manifests, Merkle-anchored execution frames.       | **Who can act**: a verified person, the written rules, the governor AI, and the system’s signed records.                                                       |
| **How actions are approved**  | Preflight policy checks, capability bounds, Aurora approval for high-risk actions, Execution Frame creation, Merkle commit. | **How changes are allowed**: checks against rules, limits on what each worker can do, boss AI signs big moves, and every action is stamped into the audit log. |
| **Proof and audit**           | Deterministic replayability, Merkle ledger anchors, Judicial Replay harness, forensic exports.                              | **How we prove it happened**: every action can be replayed exactly the same and has a cryptographic receipt you can check.                                     |
| **Enforcement and rollback**  | Hemisync drift regulator, Aurora overrides, ledger quarantine, replayed rollbacks.                                          | **How we fix mistakes**: an automatic healer watches for drift, the governor can freeze or reverse things, and suspect records are isolated for review.        |
| **Delegation and revocation** | Scoped Aurora tokens, capability manifests, Merkle-anchored revocations.                                                    | **Giving and taking away rights**: short-lived signed tokens let others act; the governor can revoke them and it’s recorded forever.                           |

### Operator Checklist

When reviewing actions or diagnosing issues, operators MUST check:

- **Identity**: Is the Google/Firebase token valid?
- **Policy**: Does the action match the Codex and the service manifest?
- **Audit**: Is there a Merkle leaf and can the frame be replayed?
- **Stability**: Has Hemisync flagged drift or triggered reconciliation?
- **Governance**: If Aurora intervened, is the override Merkle-anchored and justified?

### Operational Constraints

- `server.js:3011` is the only authoritative production runtime for BridgeAI Governed Commerce.
- `npm run start:governed` and `npm run pm2:start:governed` are the only approved startup paths.
- `infra/pm2.config.cjs` is the only authoritative PM2 manifest.
- The `server.ts` / `src/*` / `esbuild` pipeline is non-authoritative, currently broken, and deferred as a separate repair project.
- Do not claim lint/build success or `dist/server.cjs` readiness unless `npm run lint` and `npm run build` both pass in the current repo.

# THE LIVE SOVEREIGN OPERATIONS MANUAL

## 1. Core Paradigm: The Live Environment

The Sovereign Node is no longer operating in simulation or tier-0 sandbox modes.
Identity, Authentication, Treasury execution, and Governance protocols are bound to real cryptographic keys and OIDC bridges.

## 2. Global Integration Map

The local node is connected to the master Sovereign Grid at `https://go.ai-os.co.za/galaxy/`.

- **Telemetry Sync:** Real-time pulse pushed via Hemisync to the Galaxy Dashboard.
- **Identity Sync:** Google OIDC authenticated users merge with the Digital Twin via the Sovereign Router.
- **Agent Action Logging:** All prime agent operations map back to the Galaxy Knowledge base and Merkle audit trees.

## 3. Deployment Protocol (End-to-End)

1. **Verification**: `app:verify:end-to-end` runs the `verify-e2e.js` suite enforcing SSH, RBAC, Telemetry, and Hemisync constraints.
2. **Build**: Vite + esbuild compiles the artifact into a single `server.cjs` executing deterministically.
3. **Execution**: PM2 or cloud native execution wraps the runtime. No environment variables are mocked.

## 4. Hemisync Synchronization

The `/api/hemisync/*` routes act as the heartbeat between the local VPS and the external Galaxy Grid.
They synchronize the `treasuryState`, `connected` status, and cross-node events.

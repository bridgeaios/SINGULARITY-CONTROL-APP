# Environment & Platform Knowledge Base

## Runtime Context

The system operates within a sandboxed Node.js environment on Google Cloud, utilizing:

- **Port:** 3000 (Hardcoded Ingress)
- **Database:** Firestore (multi-database support)
- **Storage:** Standard ephemeral filesystem with persistent Firestore backup

## Knowledge Base & Deterministic Rules

### 1. Treasury Validation Equations

- **Balance Projections:** $V_{final} = V_{current} \times (1 + r)^n + \sum_{i=1}^n \text{AgentEfficiency}_i$
- **Target Threshold:** $58,000,000$ USD
- **Liquidity Ratio:** Must remain above 0.15 for all agent-led operations.

### 2. Platform Milestones

- **Milestone 1: Deterministic Sync** (Ledger consistency < 100ms)
- **Milestone 2: Agent UBI Deployment** (Distribution logic verified)
- **Milestone 3: Global Liquidity Bridge** (Cross-jurisdictional rails active)

### 3. Subsystem threshold (Definition of Done)

- **Code Coverage:** > 85% for Treasury modules.
- **Observability:** 100% of transaction logs must be immutable in Firestore.
- **Latency:** All treasury write operations must complete under 500ms.

## Governance Interface

- All changes to the central ledger must be signed by the **Orchestrator Agent**.
- Maintenance windows must be signaled 12 hours in advance via the `system_readiness` hook.

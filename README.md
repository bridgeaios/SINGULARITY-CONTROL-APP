# BRIDGE AI OS – Sovereign Orchestration & Central Treasury Ledger

## Overview

BRIDGE AI OS (v3.4.2-Codex) is a governed, deterministic AI operating system where math and logic meet orchestration. Its purpose is to turn abstract strategy into real, observable outcomes—managed autonomously by the **Aurora Orchestrator**, which dynamically maintains the hierarchical organogram of roles, services, agents, dashboards, and audit surfaces.

This system is designed so that:

- **It does what it says, when it says it.**
- **Control mechanisms never block valid progress.**
- **The Definition of Done** is consistent across all subsystems.

---

## Architecture (High-Level)

The stack runs on a Sovereign Node (VPS) managed by PM2, Caddy/Nginx, and backed by PostgreSQL/Firestore.

- **Hemisync OAuth + Google Flow**: Authentication routes via `/api/auth/google`, mapped directly into the Sovereign Ledger for zero-trust identity verification.
- **AUTH + MERKLE AUDIT Pipeline**: Cryptographic integrity for all identity actions. Every login, register, or verify event is hashed and anchored into a Merkle tree.
- **Superadmin Governance**: Controlled globally by `ryanpcowan@gmail.com`.
- **Singularity Control App**: Centralized dashboards (Executive View, Treasury Core, Agent Copilots) wired to real backend telemetry.
- **OpenRouter / OpenAI / Gemini**: A unified `AIGateway` abstraction (`server/services/llmGateway.ts`) routing AI workloads reliably based on environment configs.

---

## API Contract (Audit & Metrics)

The system exposes deterministic API routes for integration:

### 1. Merkle Audit APIs

- **`GET /api/auth/audit/summary`**
  - **Returns**: `{ "leaf_count": number, "depth": number, "root": string, "user_count": number }`
- **`GET /api/auth/audit/state`**
  - **Returns**: `{ "latestEvents": [ { "id": string, "action": string, "hash": string, "timestamp": string } ] }`

### 2. Singularity Metrics APIs

- **`GET /api/health`**
  - **Returns**: `{ "status": "ok", "cpu": number, "memory": number, "uptime": number }`
- **`GET /api/treasury/core`**
  - **Returns**: `{ "balance": number, "currency": "USD", "drift": number, "projection58M": number }`
- **`GET /api/system/metrics`** (via telemetry routes)
  - **Returns**: Risk scores, lead funnels, and digital twin state updates.

---

## Superadmin Operations Checklist (Daily Use)

As the Sovereign Superadmin (`ryanpcowan@gmail.com`), Ryan Cowan must run the following verification daily:

- [ ] **Verify Hemisync OAuth & Google Login Health**: Attempt login via `/login.html` and verify the OIDC state.
- [ ] **Check Merkle Audit Integrity**: Review `/auth-dashboard.html` for root hash consistency and ensure recent auth events are anchored.
- [ ] **Review Singularity Control Metrics**: Check the Executive Dashboard for CPU, latency, treasury balances, and twin activity.
- [ ] **Confirm VPS Status**: Ensure the node shows "Core Nominal" with no active alarms.
- [ ] **Validate AI Gateway**: Verify OpenRouter/OpenAI/Gemini calls are succeeding and logged correctly in the Ops metrics.
- [ ] **Review Aurora's Orchestration**: Check for any drift, anomalies, or autonomous config changes made by the orchestrator.

---

## Deployment Flow (VPS, PM2, Git)

All deployments run via `deploy.sh` or `npx tsx scripts/trigger-deploy.ts`. This triggers:

1. `git pull` from the verified source.
2. `npm run build` to compile the Vite frontend and Esbuild backend.
3. `pm2 restart bridge-ai` to restart the unified `server.cjs` Express runtime.
4. Nginx/Caddy proxies traffic to port 3000 securely.

> **Make the system real, applied, and working—so that the Central Treasury Ledger can legitimately reach its target while remaining governed, observable, and fair.**

---

## 🌟 Next Phase: Autonomous Runtime (v3.5.0-Codex)

The base state of the OS is locked in. The next phase introduces Agent Copilot expansion, the Sovereign Economy module, the Skill Registry auto-compiler, and the Singularity AI cognition layer.

Read the full blueprint here: **[v3.5.0-Codex: Autonomous Runtime Blueprint](docs/v3.5.0_Codex_Blueprint.md)**
Also see the previous phase: **[v3.4.3-Codex: Autonomous Ledger Agents](docs/v3.4.3_Codex_Blueprint.md)**
Also see the active phase: **[v3.4.4-Codex: Autonomous Execution Bounds](docs/v3.4.4_Codex_Blueprint.md)**
Also see the implementation directive: **[Phase 4 Autonomous Runtime Implementation Directive](docs/Phase4_Implementation_Directive.md)**

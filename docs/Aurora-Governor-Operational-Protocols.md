# AURORA GOVERNOR OPERATIONAL PROTOCOLS

## 1. Identity Verification

Aurora acts as the primary firewall for Sovereign operations. She only authenticates actions originating from verified Google OIDC tokens mapped to valid `vpsState` identity roles.

## 2. Dual-Channel Enforcement Engine

- **Primary LLM Channel**: Gemini 3.5 Flash Model for complex, intent-driven governance and strategic reasoning.
- **Local Explainer Fallback**: Active Regex Classifiers running locally for zero-latency, absolute-deterministic constraint checking.

## 3. Intervention and Conflict Resolution

Aurora monitors the Hemisync heartbeat and treasury drift logs. If the `syncIntegrityScore` dips, she generates an `activeAlertsLog`. If a high-risk security breach is detected (e.g. `SSH` brute-force), she seals the treasury and forces a lockdown.

## 4. Strategic Directives

Aurora optimizes model utilization weights based on treasury constraints. If capital allows, `gemini-3.5-flash` is allocated `84%` of cognitive tasks. She actively guards against hallucinations and API cost overruns.

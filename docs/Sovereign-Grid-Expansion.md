# SOVEREIGN GRID EXPANSION PLAN (MULTI-NODE)

## 1. Current State (Single Node + Galaxy Link)

The application currently operates as a standalone containerized instance that links its telemetry to `https://go.ai-os.co.za/galaxy/` via the Hemisync protocol.

## 2. Phase 2: Fractal Expansion

The Sovereign OS is designed to be self-replicating.
By utilizing the `/api/ai-studio/deploy` functionality and PM2 runtime tracers, the node can orchestrate the deployment of sub-nodes (Agents) into separate virtual environments.

## 3. Distributed Ledger Synchronization

When multi-node is active, the `MerkleAuditService` will shift from a local array to a distributed hash table. Nodes will broadcast their leaves over SSE (Server-Sent Events) to the Galaxy grid.

## 4. Global Load Balancing

Workloads (such as Revenue Discovery, AI generation tasks, and code compilation) will route across nodes based on their `systemMetrics.cpuUsage` and `queueLatency` evaluated by the `SystemReadinessEngine`.

## 5. Sovereign Authority

All nodes answer to the primary Aurora Governor (the CEO Twin) located on the root node (the `galaxy` master). No child node can execute a treasury withdrawal without an anchored Merkle proof signed by the primary identity.

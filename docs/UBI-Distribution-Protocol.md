# THE UNIVERSAL BASIC INCOME (UBI) DISTRIBUTION PROTOCOL

## 1. The Citizen Identity Map

UBI is not charity; it is a mathematical dividend of the Sovereign Grid's productivity. To receive a dividend, an identity must be cryptographically anchored via Google OIDC and registered in the `db_treasury_state` as a Verified Node Citizen.

## 2. The Dividend Calculation Engine

The Live Operational Matrix continuously calculates the treasury margin (`monthlyRevenue - monthlyBurn`).
UBI disbursements are dynamically calculated per cycle (e.g., $25.00 per node) and are strictly gated by the Treasury Margin Sustainability rule. If the projected outflow threatens the $1,750 operational burn cap, the dividend is autonomously throttled.

## 3. Autonomous Disbursement

Once Aurora verifies the Merkle state and the economic health of the grid, the Treasury Service automatically initiates the transfer to the verified destination wallets or accounts via the configured payout gateways (e.g., PayFast).

## 4. Cryptographic Proof of Payment

Every UBI disbursement is hashed into the `MerkleAuditService`. This ensures that no funds can be double-spent, misallocated, or distributed to unverified identities without leaving an immutable trace on the ledger.

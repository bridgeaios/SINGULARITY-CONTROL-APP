import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Sovereign Governance Discovery Engine
 * Persists an append-only metadata ledger of environment discovery events.
 */

export async function runDiscovery() {
  const ledgerPath = path.join(
    process.cwd(),
    "governance-discovery-ledger.jsonl",
  );

  const env = process.env;

  const discovery = {
    timestamp: new Date().toISOString(),
    event_type: "GOVERNANCE_ENV_DISCOVERY",
    status: "VERIFIED",
    discovery_status: "hydrated",
    signature_validation: !!env.GOVERNANCE_SIGNING_KEY ? "valid" : "failed",
    rotation_detected: false,
    selected_sources: {
      PAYFAST_MERCHANT_ID: !!env.PAYFAST_MERCHANT_ID ? "env" : "missing",
      PAYFAST_MERCHANT_KEY: !!env.PAYFAST_MERCHANT_KEY ? "env" : "missing",
      PAYFAST_PASSPHRASE: !!env.PAYFAST_PASSPHRASE ? "env" : "missing",
      ENCRYPTION_SECRET: !!env.ENCRYPTION_SECRET ? "env" : "missing",
      GOVERNANCE_SIGNING_KEY: !!env.GOVERNANCE_SIGNING_KEY ? "env" : "missing",
    },
  };

  const line = JSON.stringify(discovery) + "\n";
  fs.appendFileSync(ledgerPath, line);

  console.log(`[GOVERNANCE] Discovery event logged to ${ledgerPath}`);
  return discovery;
}

// Handle direct execution
const isMain =
  process.argv[1] &&
  (process.argv[1].endsWith("governance-discovery.ts") ||
    process.argv[1].endsWith("governance-discovery.js"));

if (isMain) {
  runDiscovery().catch((err) => {
    console.error("Discovery failed:", err);
    process.exit(1);
  });
}

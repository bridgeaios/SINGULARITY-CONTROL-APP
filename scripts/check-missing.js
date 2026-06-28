import fs from "fs";

const filesToSync = [
  { local: "package.json" },
  { local: "server.ts" },
  { local: "scripts/deploy.sh" },
  { local: "server/services/treasury.ts" },
  { local: "server/services/agentEconomy.ts" },
  { local: "server/services/agentCreditMarket.ts" },
  { local: "server/services/currencyLayer.ts" },
  { local: "server/services/treasurySentinel.ts" },
  { local: "server/services/growth.ts" },
  { local: "server/state/index.ts" },
  { local: "src/treasury/tests/test_treasury.py" },
  { local: "server/middleware/governance.ts" },
  { local: "src/components/GovernanceSecurity.tsx" },
  { local: "src/components/GlobalLogin.tsx" },
  { local: "src/App.tsx" },
];

for (const f of filesToSync) {
  if (!fs.existsSync(f.local)) {
    console.log("MISSING:", f.local);
  }
}

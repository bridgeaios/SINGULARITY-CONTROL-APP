import { syncWorkspaceToVps, executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  console.log("Starting sync...");
  const syncResult = await syncWorkspaceToVps();
  console.log("Sync result:", syncResult);

  console.log("Starting execute deploy.sh...");
  const executeResult = await executeRealSsh(
    "bash /var/www/bridgeai-governed-commerce/scripts/deploy.sh",
  );
  console.log("Execute result:", executeResult);
}
run();

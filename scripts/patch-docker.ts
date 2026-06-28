import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh(`
docker cp /var/www/bridgeai/v1/dashboard/public/control-surface.html staging-dashboard:/app/v1/dashboard/public/control-surface.html
docker restart staging-dashboard
  `);
  console.log("DOCKER CP RESULT:", result.output);
}
run();

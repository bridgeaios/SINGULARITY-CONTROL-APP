import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh(`
docker cp /var/www/bridgeai/v1/dashboard/public/system-status-dashboard.html staging-dashboard:/app/v1/dashboard/public/system-status-dashboard.html
docker cp /var/www/bridgeai/v1/dashboard/public/nav.html staging-dashboard:/app/v1/dashboard/public/nav.html
docker restart staging-dashboard
  `);
  console.log("DOCKER CP RESULT 2:", result.output);
}
run();

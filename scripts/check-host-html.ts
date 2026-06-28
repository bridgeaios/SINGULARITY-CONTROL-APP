import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh("find /var/www/bridgeai/v1/dashboard/public -name '*.html' 2>/dev/null");
  console.log("HOST HTML FILES:", result.output);
}
run();

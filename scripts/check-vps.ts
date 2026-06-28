import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh(
    "cat /var/www/bridgeai-governed-commerce/public/auth-dashboard.html",
  );
  console.log(result.output);
}
run();

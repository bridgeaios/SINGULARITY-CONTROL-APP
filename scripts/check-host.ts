import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh("find /var/www -name 'control-surface.html' 2>/dev/null");
  console.log("HOST FIND:", result.output);
}
run();

import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh(`docker exec staging-dashboard sh -lc "find /app -name 'control-surface.html' -o -name 'system-status-dashboard.html' -o -name 'nav.html'"`);
  console.log("DOCKER FIND:", result.output);
}
run();

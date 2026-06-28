import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh(`
sed -i 's|path /galaxy|path /api/singularity/executive /galaxy|g' /etc/caddy/Caddyfile
caddy reload --config /etc/caddy/Caddyfile
  `);
  console.log("SED CADDY RESULT:", result.output);
}
run();

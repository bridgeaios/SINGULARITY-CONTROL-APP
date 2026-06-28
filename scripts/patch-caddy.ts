import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const caddyPatchScript = `
sed -i 's|@commerce_ui {|@commerce_ui {\\n        path /api/singularity/executive|' /etc/caddy/Caddyfile
caddy reload --config /etc/caddy/Caddyfile
  `;
  const result = await executeRealSsh(caddyPatchScript);
  console.log("CADDY PATCH RESULT:", result.output);
}
run();

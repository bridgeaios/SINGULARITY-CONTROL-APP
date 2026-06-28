import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const result = await executeRealSsh("cat /etc/caddy/Caddyfile");
  console.log("CADDYFILE:", result.output);

  const ls = await executeRealSsh("ls -la /var/www");
  console.log("WWW:", ls.output);
}
run();

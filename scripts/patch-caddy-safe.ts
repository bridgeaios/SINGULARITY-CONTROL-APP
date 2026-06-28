import { executeRealSsh } from "../src/utils/vpsSsh.js";
import fs from "fs";

async function run() {
  const caddyResult = await executeRealSsh("cat /etc/caddy/Caddyfile");
  let caddyfile = caddyResult.output;

  if (!caddyfile.includes("@singularity")) {
    const patch = `
    @singularity {
        path /api/singularity/*
    }
    reverse_proxy @singularity localhost:3011
`;
    // Insert before "@api {"
    caddyfile = caddyfile.replace(/\\s*@api \\{/g, patch + "\n    @api {");
    
    // Upload and reload
    const script = `
cat << 'EOF' > /etc/caddy/Caddyfile
${caddyfile}
EOF
caddy reload --config /etc/caddy/Caddyfile
`;
    const result = await executeRealSsh(script);
    console.log("CADDY PATCH RESULT:", result.output);
  } else {
    console.log("Already patched.");
  }
}
run();

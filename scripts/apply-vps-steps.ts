import { executeRealSsh } from "../src/utils/vpsSsh.js";

async function run() {
  const script = `
# 1. Instruct Git to securely cache your credentials globally
git config --global credential.helper store

# 2. Add your environment variables to the system runtime
sed -i '/export GITHUB_USER=/d' ~/.bashrc
sed -i '/export GITHUB_TOKEN=/d' ~/.bashrc
sed -i '/export GOVERNANCE_SIGNING_KEY=/d' ~/.bashrc
sed -i '/export ENCRYPTION_SECRET=/d' ~/.bashrc

echo "export GITHUB_USER='ryanpcowan'" >> ~/.bashrc
echo "export GITHUB_TOKEN='${process.env.GITHUB_TOKEN || ''}'" >> ~/.bashrc
echo "export GOVERNANCE_SIGNING_KEY='${process.env.GOVERNANCE_SIGNING_KEY || ''}'" >> ~/.bashrc
echo "export ENCRYPTION_SECRET='${process.env.ENCRYPTION_SECRET || ''}'" >> ~/.bashrc

# 3. Reload your terminal environment
source ~/.bashrc

# 4. Clear out any drift or stalled processes
cd /var/www/bridgeai-governed-commerce
pm2 flush

# 5. Force restart the application using your Authoritative PM2 manifest and environment
pm2 start infra/pm2.config.cjs --update-env || pm2 restart bridgeai-governed-commerce
pm2 save

echo "VPS steps applied."
`;

  console.log("Applying VPS steps...");
  const result = await executeRealSsh(script);
  console.log("RESULT:", result.output);
}
run();

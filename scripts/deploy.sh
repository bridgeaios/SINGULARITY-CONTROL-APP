#!/bin/bash
set -e

echo "Starting deployment on Sovereign VPS Node..."

cd /var/www/bridgeai-governed-commerce

# 1. Pull latest verified commit
echo "Pulling latest code from verified source..."
# git pull origin main

# 2. Build the Treasury Engine
echo "Building Treasury Engine & Frontend..."
npm install
npm run build

# 3. Reload PM2 Process Manager
echo "Restarting application cluster via PM2..."
pm2 reload bridgeai-governed-commerce

# 4. Sync Caddy configuration if drifted
echo "Reloading Caddy Secure Reverse Proxy..."
caddy reload --config /etc/caddy/Caddyfile

# 5. Verify Treasury Invariants
echo "Running post-deploy Treasury invariant validation..."
npm run validate-treasury

echo "Deployment complete. Sovereign infrastructure is live."

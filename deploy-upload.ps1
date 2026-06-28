<#
.SYNOPSIS
Deploy upload script for Windows.

.DESCRIPTION
Verifies workspace, builds ZIP, uploads to VPS, and triggers remote deployment.
#>

$ErrorActionPreference = "Stop"
$VPS_IP = "102.208.228.44"
$VPS_USER = "root"
$ARCHIVE_NAME = "bridgeai-governed-commerce.zip"

Write-Host "=== BRIDGE AI OS :: DEPLOYMENT PIPELINE ===" -ForegroundColor Cyan

# 1. Verify Git State
Write-Host "Verifying Git state..."
if (Test-Path ".git") {
    $gitStatus = git status --porcelain
    if ($gitStatus) {
        Write-Warning "Git working directory is not clean."
    }
    
    if (Test-Path ".git/rebase-merge") {
        $confirm = Read-Host "Incomplete rebase detected. Abort rebase? (y/n)"
        if ($confirm -eq 'y') {
            git rebase --abort
        } else {
            Write-Error "Deployment aborted due to incomplete rebase."
            exit 1
        }
    }
}

# 2. Verify workspace & root package.json
Write-Host "Verifying workspace..."
if (!(Test-Path "package.json")) {
    Write-Error "root package.json not found!"
    exit 1
}

# 3. Build deployment archive
Write-Host "Building deployment archive ($ARCHIVE_NAME)..."
if (Test-Path $ARCHIVE_NAME) {
    Remove-Item $ARCHIVE_NAME -Force
}

# Exclude unnecessary directories
$exclude = @(".git", "node_modules", "dist", "build", ".next", "coverage", "playwright-report", "test-results", ".bun", ".cache")
Compress-Archive -Path * -DestinationPath $ARCHIVE_NAME -Update

# 4. Verify archive
if (!(Test-Path $ARCHIVE_NAME)) {
    Write-Error "Failed to create archive!"
    exit 1
}
Write-Host "Archive created successfully." -ForegroundColor Green

# 5. Upload archive
Write-Host "Uploading archive to VPS ($VPS_USER@$VPS_IP)..."
scp $ARCHIVE_NAME "${VPS_USER}@${VPS_IP}:/root/$ARCHIVE_NAME"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Upload failed!"
    exit 1
}

# 6. Upload deploy script
Write-Host "Uploading remote deploy script..."
scp deploy-bridge.sh "${VPS_USER}@${VPS_IP}:/root/deploy-bridge.sh"

# 7. Execute remote deployment
Write-Host "Executing remote deployment..."
ssh "${VPS_USER}@${VPS_IP}" "chmod +x /root/deploy-bridge.sh && /root/deploy-bridge.sh"

Write-Host "Deployment pipeline initiated remotely." -ForegroundColor Green

import { Client } from "ssh2";
import fs from "fs";
import path from "path";
import { isCommandDangerous } from "./sshGuard.js";

const VPS_CONFIG = {
  host: "102.208.228.44",
  port: 22,
  username: "root",
  password: process.env.VPS_PASSWORD || "RyanMarv1992",
  readyTimeout: 10000,
};

// Check if credentials are set
export function getVpsConfig() {
  return VPS_CONFIG;
}

/**
 * Execute command on the real remote VPS
 */
export async function executeRealSsh(
  command: string,
  currentDir: string = "~"
): Promise<{
  success: boolean;
  exitCode: number;
  output: string;
  currentDir: string;
  errorType: string | null;
  message?: string;
}> {
  const { dangerous, matchedPattern } = isCommandDangerous(command);
  if (dangerous) {
    return {
      success: false,
      exitCode: 403,
      errorType: "DangerousCommandBlockedException",
      output: "",
      currentDir,
      message: `Safety Guardrail Intervention: The command matches recursive file deletions, system shutdowns, or partition formats ("${matchedPattern}") and was intercepted. Output blocked.`,
    };
  }

  return new Promise((resolve) => {
    const conn = new Client();
    conn
      .on("ready", () => {
        // We chain pwd command to get resulting working directory
        const baseDir = currentDir === "~" ? "/root" : currentDir;
        const wrappedCommand = `cd ${baseDir} && (${command}) ; echo "___PWD_SPLIT___" ; pwd`;

        conn.exec(wrappedCommand, (err, stream) => {
          if (err) {
            conn.end();
            return resolve({
              success: false,
              exitCode: 1,
              errorType: "SshExecutionException",
              output: `SSH Execution failed: ${err.message}`,
              currentDir,
            });
          }

          let stdout = "";
          let stderr = "";

          stream
            .on("close", (code) => {
              conn.end();
              const combined = (stdout + stderr).trim();
              const splitIndex = combined.indexOf("___PWD_SPLIT___");
              let output = combined;
              let nextDir = currentDir;

              if (splitIndex !== -1) {
                output = combined.substring(0, splitIndex).trim();
                const pwdPart = combined.substring(splitIndex + "___PWD_SPLIT___".length).trim();
                if (pwdPart) {
                  const lines = pwdPart.split("\n");
                  const lastLine = lines[lines.length - 1].trim();
                  if (lastLine.startsWith("/")) {
                    nextDir = lastLine === "/root" ? "~" : lastLine;
                  }
                }
              }

              // Strip off directory output from error states
              if (code !== 0 && !output) {
                output = stderr.trim() || `Command exited with non-zero code: ${code}`;
              }

              resolve({
                success: code === 0,
                exitCode: code ?? 0,
                output,
                currentDir: nextDir,
                errorType: code === 0 ? null : "CommandFailedException",
              });
            })
            .on("data", (data: any) => {
              stdout += data.toString();
            })
            .stderr.on("data", (data: any) => {
              stderr += data.toString();
            });
        });
      })
      .on("error", (err) => {
        resolve({
          success: false,
          exitCode: 500,
          errorType: "SshConnectionFailedException",
          output: `Unable to connect to VPS ${VPS_CONFIG.host}:${VPS_CONFIG.port}. Error: ${err.message}. Please verify SSH server status.`,
          currentDir,
        });
      })
      .connect(VPS_CONFIG);
  });
}

/**
 * List files via real SFTP
 */
export async function listRealSftp(dirPath: string = "/var/www/bridgeai-governed-commerce"): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn
      .on("ready", () => {
        conn.sftp((err, sftp) => {
          if (err) {
            conn.end();
            return reject(err);
          }

          sftp.readdir(dirPath, (err, list) => {
            conn.end();
            if (err) {
              return reject(err);
            }

            const files = list.map((item) => {
              const fullPath = path.join(dirPath, item.filename);
              return {
                name: item.filename,
                path: fullPath,
                size: `${item.attrs.size} B`,
                lastMod: new Date(item.attrs.mtime * 1000).toISOString(),
                attrs: item.attrs,
              };
            });
            resolve(files);
          });
        });
      })
      .on("error", reject)
      .connect(VPS_CONFIG);
  });
}

/**
 * Sync entire workspace folder to real VPS via SFTP
 */
export async function syncWorkspaceToVps(): Promise<{ success: boolean; filesSynced: number; message: string }> {
  const localDir = process.cwd();
  const remoteDir = "/var/www/bridgeai-governed-commerce";

  const filesToSync = [
    { local: "server.ts", remote: `${remoteDir}/server.ts` },
    { local: "scripts/deploy.sh", remote: `${remoteDir}/scripts/deploy.sh` },
    { local: "server/services/treasury.ts", remote: `${remoteDir}/server/services/treasury.ts` },
    { local: "server/services/agentEconomy.ts", remote: `${remoteDir}/server/services/agentEconomy.ts` },
    { local: "server/services/agentCreditMarket.ts", remote: `${remoteDir}/server/services/agentCreditMarket.ts` },
    { local: "server/services/currencyLayer.ts", remote: `${remoteDir}/server/services/currencyLayer.ts` },
    { local: "server/services/treasurySentinel.ts", remote: `${remoteDir}/server/services/treasurySentinel.ts` },
    { local: "server/services/growth.ts", remote: `${remoteDir}/server/services/growth.ts` },
    { local: "server/state/index.ts", remote: `${remoteDir}/server/state/index.ts` },
    { local: "src/treasury/tests/test_treasury.py", remote: `${remoteDir}/src/treasury/tests/test_treasury.py` },
    { local: "server/middleware/governance.ts", remote: `${remoteDir}/server/middleware/governance.ts` },
    { local: "src/components/GovernanceSecurity.tsx", remote: `${remoteDir}/src/components/GovernanceSecurity.tsx` },
    { local: "src/components/GlobalLogin.tsx", remote: `${remoteDir}/src/components/GlobalLogin.tsx` },
    { local: "src/App.tsx", remote: `${remoteDir}/src/App.tsx` },
    { local: "public/login.html", remote: `${remoteDir}/public/login.html` },
    { local: "public/auth-dashboard.html", remote: `${remoteDir}/public/auth-dashboard.html` },
    { local: "public/onboarding.html", remote: `${remoteDir}/public/onboarding.html` },
    { local: "README.md", remote: `${remoteDir}/README.md` },
    { local: "server/routes/auth.ts", remote: `${remoteDir}/server/routes/auth.ts` },
    { local: "server/routes/audit.ts", remote: `${remoteDir}/server/routes/audit.ts` },
    { local: "server/routes/aiStudio.ts", remote: `${remoteDir}/server/routes/aiStudio.ts` },
    { local: "server/services/llmGateway.ts", remote: `${remoteDir}/server/services/llmGateway.ts` },
    { local: "src/components/SovereignAuditLedger.tsx", remote: `${remoteDir}/src/components/SovereignAuditLedger.tsx` },
    { local: "docs/v3.5.0_Codex_Blueprint.md", remote: `${remoteDir}/docs/v3.5.0_Codex_Blueprint.md` },
  ];

  return new Promise((resolve) => {
    const conn = new Client();
    conn
      .on("ready", () => {
        conn.sftp(async (err, sftp) => {
          if (err) {
            conn.end();
            return resolve({ success: false, filesSynced: 0, message: `SFTP initialization failed: ${err.message}` });
          }

          try {
            // Helper function to recursively create remote directory
            const makeRemoteDir = (dir: string) => {
              return new Promise<void>((res) => {
                sftp.mkdir(dir, () => {
                  res(); // ignore error if already exists
                });
              });
            };

            await makeRemoteDir(remoteDir);
            await makeRemoteDir(`${remoteDir}/scripts`);
            await makeRemoteDir(`${remoteDir}/server`);
            await makeRemoteDir(`${remoteDir}/server/services`);
            await makeRemoteDir(`${remoteDir}/server/routes`);
            await makeRemoteDir(`${remoteDir}/server/state`);
            await makeRemoteDir(`${remoteDir}/server/middleware`);
            await makeRemoteDir(`${remoteDir}/src`);
            await makeRemoteDir(`${remoteDir}/src/components`);
            await makeRemoteDir(`${remoteDir}/src/treasury`);
            await makeRemoteDir(`${remoteDir}/src/treasury/tests`);
            await makeRemoteDir(`${remoteDir}/public`);
            await makeRemoteDir(`${remoteDir}/docs`);

            let count = 0;
            for (const fileConf of filesToSync) {
              const localPath = path.join(localDir, fileConf.local);
              if (fs.existsSync(localPath)) {
                const content = fs.readFileSync(localPath);
                await new Promise<void>((resWrite, rejWrite) => {
                  sftp.writeFile(fileConf.remote, content, (writeErr) => {
                    if (writeErr) rejWrite(writeErr);
                    else {
                      count++;
                      resWrite();
                    }
                  });
                });
              }
            }

            conn.end();
            resolve({
              success: true,
              filesSynced: count,
              message: `Successfully synchronized ${count} vital system files to ${remoteDir} on remote VPS.`,
            });
          } catch (syncErr: any) {
            conn.end();
            resolve({
              success: false,
              filesSynced: 0,
              message: `Sync transfer halted: ${syncErr.message}`,
            });
          }
        });
      })
      .on("error", (err) => {
        resolve({
          success: false,
          filesSynced: 0,
          message: `Connection failed: ${err.message}`,
        });
      })
      .connect(VPS_CONFIG);
  });
}

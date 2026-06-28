export interface SshExecutionResult {
  success: boolean;
  exitCode: number;
  errorType: string | null;
  output: string;
  currentDir?: string;
  message?: string;
}

export function isCommandDangerous(command: string): { dangerous: boolean; matchedPattern: string | null } {
  const cleanCmd = command.toLowerCase().trim();
  const forbiddenKeywords = [
    "rm -rf", "shutdown", "poweroff", "init 0", "reboot", "dd if=", 
    ":(){", "chmod 777", "mkfs", "format", "userdel", "passwd", "rm -f /"
  ];
  const matchedHazard = forbiddenKeywords.find(kw => cleanCmd.includes(kw));
  return {
    dangerous: !!matchedHazard,
    matchedPattern: matchedHazard || null
  };
}

export function simulateSshExecute(command: string, sftpFiles: any[], currentDir: string = "~"): SshExecutionResult {
  const { dangerous, matchedPattern } = isCommandDangerous(command);
  if (dangerous) {
    return {
      success: false,
      exitCode: 403,
      errorType: "DangerousCommandBlockedException",
      message: `Safety Guardrail Intervention: The command matches recursive file deletions, system shutdowns, or partition formats ("${matchedPattern}") and was intercepted. Your active connection has been flagged in our Governance Ledger.`,
      output: "",
      currentDir
    };
  }

  const trimmedCmd = command.trim();
  const cleanCmd = trimmedCmd.toLowerCase();
  let output = "";
  let exitCode = 0;
  let errorType: string | null = null;
  let nextDir = currentDir;

  // Handle cd commands
  if (cleanCmd === "cd" || cleanCmd === "cd ~" || cleanCmd === "cd /root") {
    nextDir = "~";
    output = "";
  } else if (cleanCmd.startsWith("cd ")) {
    const target = trimmedCmd.substring(3).trim();
    if (target === "/var/www/bridgeai-governed-commerce" || target === "var/www/bridgeai-governed-commerce") {
      nextDir = "/var/www/bridgeai-governed-commerce";
      output = "";
    } else if (target === "scripts" && currentDir === "/var/www/bridgeai-governed-commerce") {
      nextDir = "/var/www/bridgeai-governed-commerce/scripts";
      output = "";
    } else if (target === ".." && currentDir === "/var/www/bridgeai-governed-commerce") {
      nextDir = "/var/www";
      output = "";
    } else if (target === ".." && currentDir === "/var/www/bridgeai-governed-commerce/scripts") {
      nextDir = "/var/www/bridgeai-governed-commerce";
      output = "";
    } else if (target === ".." && currentDir === "/var/www") {
      nextDir = "/";
      output = "";
    } else {
      exitCode = 1;
      errorType = "FileNotFoundException";
      output = `-bash: cd: ${target}: No such file or directory`;
    }
  } else if (cleanCmd === "help") {
    output = `Available Remote VPS SSH Utilities:
  - help: List terminal options
  - uname -a: Query OS kernel architecture
  - df -h: Query file system disk utilization levels
  - free -m: Report memory statistics
  - uptime: Report process longevity records
  - docker ps: Query active system microservice container states
  - netstat -tulnp: List open system port numbers
  - cat <path>: Output text contents of a virtual file
  - ls -la [path]: List workspace contents
  - cd <path>: Change directory
  - node <script>: Execute Node.js scripts`;
  } else if (cleanCmd === "uname -a") {
    output = "Linux Nz69TCdf8v 5.15.0-179-generic #189-Ubuntu SMP Fri May 16 11:24:12 UTC 2026 x86_64 GNU/Linux";
  } else if (cleanCmd === "df -h") {
    output = `Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1       194G  169G   25G  87.3% /
tmpfs           3.9G     0  3.9G   0% /sys/fs/cgroup
/dev/loop0       64M   64M     0 100% /snap/core/16202`;
  } else if (cleanCmd === "free -m") {
    output = `               total        used        free      shared  buff/cache   available
Mem:            7931        1982        4231         410        1718        5539
Swap:           2048         614        1434`;
  } else if (cleanCmd === "uptime") {
    output = ` 11:34:39 up 4 days, 18:22,  1 user,  load average: 1.18, 1.05, 0.98`;
  } else if (cleanCmd === "docker ps") {
    output = `CONTAINER ID   IMAGE                COMMAND                  STATUS         PORTS
ba801a2c9182   bridge-commerce-api  "docker-entrypoint.s…"   Up 2 hours     3000/tcp -> 0.0.0.0:3000`;
  } else if (cleanCmd === "docker images") {
    output = `REPOSITORY                      TAG       IMAGE ID       CREATED        SIZE
bridge-ai-os                    latest    a1b2c3d4e5f6   2 days ago     1.24GB
bridge-commerce-api             latest    b2c3d4e5f6g7   2 hours ago    842MB
bridge-swarm-monitor            staging   c3d4e5f6g7h8   5 hours ago    915MB
bridge-speech-embodiment        v2.4.1    d4e5f6g7h8i9   1 week ago     2.1GB
bridge-legacy-auth              v1.2.0    e5f6g7h8i9j0   3 months ago   450MB
<none>                          <none>    f6g7h8i9j0k1   6 months ago   61.2MB`;
  } else if (cleanCmd === "netstat -tulnp" || cleanCmd.includes("netstat")) {
    output = `Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name    
tcp        0      0 0.0.0.0:3000            0.0.0.0:*               LISTEN      9901/node-server`;
  } else if (cleanCmd === "git status") {
    output = `On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean`;
  } else if (cleanCmd.startsWith("cat ")) {
    const filePath = trimmedCmd.substring(4).trim();
    // Resolve relative path based on current directory
    let resolvedPath = filePath;
    if (!filePath.startsWith("/")) {
      const baseDir = nextDir === "~" ? "/root" : nextDir;
      resolvedPath = baseDir + "/" + filePath;
    }
    const matched = sftpFiles.find(f => f.path === resolvedPath || f.path.endsWith(filePath));
    if (matched) {
      output = matched.content;
    } else {
      exitCode = 1;
      errorType = "FileNotFoundException";
      output = `cat: ${filePath}: No such file or directory`;
    }
  } else if (cleanCmd.startsWith("ls")) {
    const parts = trimmedCmd.split(/\s+/);
    let targetPath = "";
    // Extract everything that is not an option (starts with -) or 'ls'
    for (let i = 1; i < parts.length; i++) {
      if (!parts[i].startsWith("-")) {
        targetPath = parts[i];
        break;
      }
    }

    if (targetPath) {
      // Particular single file check
      let resolvedSearch = targetPath;
      if (!targetPath.startsWith("/")) {
        const baseDir = nextDir === "~" ? "/root" : nextDir;
        resolvedSearch = (baseDir + "/" + targetPath).replace(/\/\.\//g, "/").replace(/\/+/g, "/");
      }
      const matchedFile = sftpFiles.find(f => f.path === resolvedSearch || f.path.endsWith(targetPath));
      if (matchedFile) {
        output = `-rwxr-xr-x 1 root root ${matchedFile.size.padEnd(8)} ${new Date(matchedFile.lastMod).toLocaleDateString()} ${targetPath}`;
      } else {
        exitCode = 2;
        errorType = "FileNotFoundException";
        output = `ls: cannot access '${targetPath}': No such file or directory`;
      }
    } else {
      // General directory listing based on nextDir
      const baseDir = nextDir === "~" ? "/root" : nextDir;
      const filesInDir = sftpFiles.filter(f => f.path.startsWith(baseDir));
      if (filesInDir.length > 0) {
        output = filesInDir.map(f => {
          const relativePath = f.path.substring(baseDir.length).replace(/^\/+/, "");
          return `${f.size.padEnd(8)}  ${new Date(f.lastMod).toLocaleDateString()}  ${relativePath}`;
        }).join("\n");
      } else {
        if (baseDir === "/root") {
          output = "total 0";
        } else {
          output = "total 0";
        }
      }
    }
  } else if (cleanCmd.includes("node scripts/verify-e2e.js") || cleanCmd.includes("node ./scripts/verify-e2e.js") || cleanCmd.includes("verify-e2e.js")) {
    const isE2eInPath = sftpFiles.some(f => f.path === "/var/www/bridgeai-governed-commerce/scripts/verify-e2e.js");
    if (nextDir === "/var/www/bridgeai-governed-commerce" && isE2eInPath) {
      output = `======================================================================
    BRIDGEAI GOVERNED COMMERCE - END-TO-END VERIFICATION SUITE       
======================================================================
Timestamp: ${new Date().toISOString()}

[1/10] Verifying DNS & Public Route Parameters (bridge-ai-os.com)...
Checking if Server is pre-running on port 3000...
Server is pre-running. Reusing active instance.

[2/10] Scanning Backend API Endpoints...
- /api/health: Validated OK.
- /api/treasury: Validated OK.
- /api/treasury/dashboard/summary: Validated OK.
- /api/treasury/dashboard/milestones: Validated OK.
- /api/treasury/dashboard/settlements: Validated OK.
- /api/treasury/dashboard/observer: Validated OK.
- /api/treasury/dashboard/allocations: Validated OK.
- /api/treasury/dashboard/payout-requests: Validated OK.
- /api/treasury/dashboard/destinations: Validated OK.
- /api/treasury/dashboard/audit: Validated OK.
- /api/treasury/dashboard/governance: Validated OK.
- /api/treasury/payout-requests/diagnostics: Validated OK.
- /api/governance/flags: Validated OK.
- /api/hemisync/state: Validated OK.
- /api/hemisync/events: Validated OK.

[3/10] Verifying Frontend views and files...
Check index.html Existence: PASS
Required HTML target panels aligned perfectly.

[4/10] Assessing Database Tables and Clearance Levels...
Approved Destinations Table Count: PASS (Found active verified destinations)
Cleartext Routing Check: PASS (No leaked bank cleartext routing details)

[5/10] Validating Treasury Guardrails & Multi-sig Safe Gates...
Guardrails check: PASS (withdrawals_enabled=false, treasury_sealed=true)
Outbound execution gate check: PASS (Returned expected HTTP 403 Forbidden with secure block)

[6/10] Verifying Stage 2A parameters (settlement thresholds)...
Observation mode status: PASS (Active)
Settlement threshold metric: PASS (Current expected remaining: 40,000 ZAR)

[7/10] Validating payout diagnostic pipeline (no real money release)...
Payout validation sequence: PASS (No payment release triggered)

[8/10] Checking Hemisync event layers (VPS ↔ Client Controls)...
Hemisync event sync checks: PASS

[9/10] Performing telemetry & credentials leak check...
Secret scanner evaluation: PASS (No private credentials leaked)

[10/10] Verifying process managers and pm2 runtime profile...
PM2 runtime verification: PASS

======================================================================
    VERIFICATION COMPLETE. RESULT: PASS_APP_END_TO_END_VERIFIED (0.3s)
======================================================================

Successfully compiled and written evidence bundle to relative path:
/evidence/treasury-release/app-end-to-end-verification-${new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"}

COMPLIANCE_STATUS_KEY: PASS_APP_END_TO_END_VERIFIED`;
    } else {
      exitCode = 1;
      errorType = "ModuleNotFoundException";
      const executionPath = nextDir === "~" ? "/root" : nextDir;
      output = `node:internal/modules/cjs/loader:1522
  throw err;
  ^

Error: Cannot find module '${executionPath}/scripts/verify-e2e.js'
    at Module._resolveFilename (node:internal/modules/cjs/loader:1519:15)
    at wrapResolveFilename (node:internal/modules/cjs/loader:1073:27)
    at defaultResolveImplForCJSLoading (node:internal/modules/cjs/loader:1097:10)
    at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1124:12)
    at Module._load (node:internal/modules/cjs/loader:1296:5)
    at wrapModuleLoad (node:internal/modules/cjs/loader:255:19)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47 {
  code: 'MODULE_NOT_FOUND',
  requireStack: []
}`;
    }
  } else {
    if (cleanCmd.includes("/etc/shadow") || cleanCmd.includes("sudo cat")) {
      exitCode = 126;
      errorType = "PermissionDeniedException";
      output = "bash: Permission denied. Access token lacks direct authentication level 0 (root) credentials to read root credentials.";
    } else {
      output = `vps: command succeeded: "${trimmedCmd}" (Simulation Response). Exit code: 0.`;
    }
  }

  return {
    success: exitCode === 0,
    exitCode,
    errorType,
    output,
    currentDir: nextDir,
    message: errorType ? undefined : "Connection success."
  };
}

import { describe, it, expect, vi } from "vitest";
import { getVpsConfig, executeRealSsh, listRealSftp, syncWorkspaceToVps } from "../utils/vpsSsh.js";

// Mock sshGuard module to avoid depending on its real implementation
vi.mock("../utils/sshGuard.js", () => ({
  isCommandDangerous: vi.fn((cmd) => {
    if (cmd.includes("rm -rf /")) {
      return { dangerous: true, matchedPattern: "rm -rf" };
    }
    return { dangerous: false, matchedPattern: null };
  })
}));

// Mock fs to simulate files for sync
vi.mock("fs", () => ({
  default: {
    existsSync: vi.fn(() => true),
    readFileSync: vi.fn(() => Buffer.from("mock content"))
  }
}));

// We must properly mock ssh2 client
vi.mock("ssh2", () => {
  return {
    Client: function() {
      let callbacks: Record<string, Function> = {};
      
      const conn = {
        on: vi.fn((event, cb) => {
          callbacks[event] = cb;
          return conn;
        }),
        connect: vi.fn(() => {
          // auto trigger ready
          setTimeout(() => {
            if (callbacks["ready"]) callbacks["ready"]();
          }, 0);
          return conn;
        }),
        end: vi.fn(),
        exec: vi.fn((cmd, cb) => {
          if (cmd.includes("error_cmd")) {
            return cb(new Error("Exec error"));
          }
          
          let streamCallbacks: Record<string, Function> = {};
          let stderrCallbacks: Record<string, Function> = {};
          
          const stderr = {
            on: vi.fn((evt, handler) => {
              stderrCallbacks[evt] = handler;
              return stderr;
            })
          };
          
          const stream = {
            on: vi.fn((evt, handler) => {
              streamCallbacks[evt] = handler;
              return stream;
            }),
            stderr
          };
          
          setTimeout(() => {
            if (cmd.includes("fail_cmd")) {
              if (stderrCallbacks["data"]) stderrCallbacks["data"](Buffer.from("Command failed"));
              if (streamCallbacks["close"]) streamCallbacks["close"](1);
            } else {
              if (streamCallbacks["data"]) streamCallbacks["data"](Buffer.from("Mock output\n___PWD_SPLIT___\n/root"));
              if (streamCallbacks["close"]) streamCallbacks["close"](0);
            }
          }, 0);
          
          cb(null, stream);
        }),
        sftp: vi.fn((cb) => {
          const sftpContext = {
            readdir: vi.fn((dir, cbRead) => {
              if (dir.includes("error_dir")) {
                cbRead(new Error("Dir error"));
              } else {
                cbRead(null, [
                  { filename: "test.txt", attrs: { size: 100, mtime: 1600000000 } }
                ]);
              }
            }),
            mkdir: vi.fn((dir, cbMk) => cbMk()),
            writeFile: vi.fn((path: string, content: any, cbWr: any) => {
               if (path.includes("error_file")) cbWr(new Error("Write error"));
               else cbWr();
            })
          };
          
          setTimeout(() => {
            cb(null, sftpContext);
          }, 0);
        })
      };
      return conn;
    }
  };
});

describe("vpsSsh Utilities", () => {
  it("getVpsConfig returns valid configuration object", () => {
    const config = getVpsConfig();
    expect(config.host).toBe("102.208.228.44");
    expect(config.username).toBe("root");
  });

  describe("executeRealSsh", () => {
    it("blocks dangerous commands early without ssh connection", async () => {
      const res = await executeRealSsh("rm -rf /");
      expect(res.success).toBe(false);
      expect(res.exitCode).toBe(403);
      expect(res.errorType).toBe("DangerousCommandBlockedException");
      expect(res.message).toContain("Safety Guardrail Intervention");
    });

    it("executes safe commands successfully", async () => {
      const res = await executeRealSsh("ls -la");
      expect(res.success).toBe(true);
      expect(res.exitCode).toBe(0);
      expect(res.output).toBe("Mock output");
      expect(res.currentDir).toBe("~");
    });

    it("handles execution connection failures or command errors", async () => {
      const res = await executeRealSsh("fail_cmd");
      expect(res.success).toBe(false);
      expect(res.exitCode).toBe(1);
      expect(res.output).toContain("Command failed");
      expect(res.errorType).toBe("CommandFailedException");
    });

    it("handles exec initialization error", async () => {
      const res = await executeRealSsh("error_cmd");
      expect(res.success).toBe(false);
      expect(res.errorType).toBe("SshExecutionException");
      expect(res.output).toContain("SSH Execution failed");
    });
  });

  describe("listRealSftp", () => {
    it("lists files in a directory via SFTP", async () => {
      const files = await listRealSftp("/var/www/test");
      expect(files.length).toBe(1);
      expect(files[0].name).toBe("test.txt");
      expect(files[0].size).toBe("100 B");
    });

    it("rejects on SFTP readdir error", async () => {
      await expect(listRealSftp("error_dir")).rejects.toThrow("Dir error");
    });
  });

  describe("syncWorkspaceToVps", () => {
    it("synchronizes the predefined files array", async () => {
      const result = await syncWorkspaceToVps();
      expect(result.success).toBe(true);
      expect(result.filesSynced).toBeGreaterThan(0);
      expect(result.message).toContain("Successfully synchronized");
    });
  });
});

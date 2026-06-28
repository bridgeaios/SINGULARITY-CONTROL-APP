import { describe, it, expect } from 'vitest';
import { isCommandDangerous, simulateSshExecute } from '../utils/sshGuard.js';

describe('SSH Command Execution Safety Sandbox', () => {
  it('identifies dangerous commands with recursive deletion or power sequences', () => {
    const dangerousCommands = [
      'rm -rf /',
      'shutdown now',
      'chmod 777 /opt/bridge-os',
      'reboot',
      'dangerous-prefix rm -rf /etc/passwd'
    ];

    dangerousCommands.forEach((cmd) => {
      const result = isCommandDangerous(cmd);
      expect(result.dangerous).toBe(true);
      expect(result.matchedPattern).not.toBeNull();
    });
  });

  it('allows safe queries and processes standard outputs', () => {
    const safeQueries = [
      'help',
      'uname -a',
      'df -h',
      'uptime',
      'docker ps'
    ];

    safeQueries.forEach((cmd) => {
      const safety = isCommandDangerous(cmd);
      expect(safety.dangerous).toBe(false);

      const execution = simulateSshExecute(cmd, []);
      expect(execution.success).toBe(true);
      expect(execution.exitCode).toBe(0);
      expect(execution.output).not.toHaveLength(0);
    });
  });

  it('correctly blocks dangerous command execute request', () => {
    const dangerousCommand = 'rm -rf /opt/bridge-os';
    const execution = simulateSshExecute(dangerousCommand, []);
    expect(execution.success).toBe(false);
    expect(execution.exitCode).toBe(403);
    expect(execution.errorType).toBe('DangerousCommandBlockedException');
    expect(execution.message).toContain('intercepted');
  });

  it('correctly simulates file readout via cat utility', () => {
    const sftpFilesMock = [
      { path: '/opt/bridge-os/package.json', content: '{"name": "test"}', size: '15 B', lastMod: new Date().toISOString() }
    ];

    const executionSuccess = simulateSshExecute('cat package.json', sftpFilesMock);
    expect(executionSuccess.success).toBe(true);
    expect(executionSuccess.output).toBe('{"name": "test"}');

    const executionFail = simulateSshExecute('cat non_existent_file.ts', sftpFilesMock);
    expect(executionFail.success).toBe(false);
    expect(executionFail.exitCode).toBe(1);
    expect(executionFail.errorType).toBe('FileNotFoundException');
  });
});

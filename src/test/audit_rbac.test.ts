import { describe, it, expect } from 'vitest';
import { AuditLog } from '../types.js';

// Replicating clearance filtering rules to verify RBAC state machines
function getRbacClearance(role: string) {
  switch (role) {
    case 'Owner':
    case 'Admin':
      return { canViewSsh: true, canViewDeploys: true };
    case 'Operator':
      return { canViewSsh: true, canViewDeploys: false };
    case 'Developer':
      return { canViewSsh: false, canViewDeploys: false };
    default:
      return { canViewSsh: false, canViewDeploys: false };
  }
}

function filterAuditLogs(logs: AuditLog[], role: string) {
  const clearance = getRbacClearance(role);
  return logs.filter(log => {
    const isSshLog = log.action.includes('SSH') || log.action.includes('SFTP') || log.action.includes('Command');
    const isDeployLog = log.action.includes('OS Core') || log.action.includes('System Rollback');
    
    if (isSshLog && !clearance.canViewSsh) {
      return false;
    }
    if (isDeployLog && !clearance.canViewDeploys) {
      return false;
    }
    return true;
  });
}

describe('Audit Ledger RBAC Integrity Checks', () => {
  const mockLogs: AuditLog[] = [
    { id: '1', timestamp: new Date().toISOString(), userEmail: 'r@c.com', userRole: 'Owner', action: 'SSH Terminal Command', details: 'df -h' },
    { id: '2', timestamp: new Date().toISOString(), userEmail: 'r@c.com', userRole: 'Owner', action: 'OS Core Deployment', details: 'version 2.1' },
    { id: '3', timestamp: new Date().toISOString(), userEmail: 's@m.com', userRole: 'Developer', action: 'Skill Config Modified', details: 'cognitive update' },
    { id: '4', timestamp: new Date().toISOString(), userEmail: 'h@m.com', userRole: 'System', action: 'Drift Integrity Check', details: 'drift scanned' }
  ];

  it('allows Owners/Admins to view all system actions including SSH and raw Deployments', () => {
    const results = filterAuditLogs(mockLogs, 'Owner');
    expect(results).toHaveLength(4);
    expect(results.some(l => l.action === 'SSH Terminal Command')).toBe(true);
    expect(results.some(l => l.action === 'OS Core Deployment')).toBe(true);
  });

  it('restricts Operators from low-level bare-metal App System Core Deployment files', () => {
    const results = filterAuditLogs(mockLogs, 'Operator');
    expect(results).toHaveLength(3);
    expect(results.some(l => l.action === 'SSH Terminal Command')).toBe(true);
    expect(results.some(l => l.action === 'OS Core Deployment')).toBe(false);
  });

  it('blocks Developers from raw SSH commands and OS Core Deployments', () => {
    const results = filterAuditLogs(mockLogs, 'Developer');
    expect(results).toHaveLength(2);
    expect(results.some(l => l.action === 'SSH Terminal Command')).toBe(false);
    expect(results.some(l => l.action === 'OS Core Deployment')).toBe(false);
    expect(results.some(l => l.action === 'Skill Config Modified')).toBe(true);
  });
});

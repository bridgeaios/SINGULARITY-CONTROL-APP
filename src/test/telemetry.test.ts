import { describe, it, expect } from 'vitest';
import { evaluateTelemetryRule, AlertRule, TriggeredAlert } from '../utils/telemetryEvaluator.js';

describe('Telemetry Metrics Processing Pipeline', () => {
  const dummyRules: AlertRule[] = [
    { id: "r-1", metric: "cpuUsage", displayName: "VPS CPU Limit", threshold: 80, operator: 'gt', unit: '%', enabled: true, severity: 'warning' },
    { id: "r-2", metric: "ramUsage", displayName: "VPS RAM Boundary", threshold: 6.0, operator: 'gt', unit: 'GB', enabled: true, severity: 'warning' },
    { id: "r-3", metric: "faultRate", displayName: "Swarm Fault Rate", threshold: 1.0, operator: 'gt', unit: '%', enabled: false, severity: 'critical' }
  ];

  it('declares no trigger if rule is disabled', () => {
    const disabledRule = dummyRules.find(r => !r.enabled)!;
    const result = evaluateTelemetryRule(disabledRule, 1.5, []);
    expect(result.trigger).toBe(false);
    expect(result.alert).toBeUndefined();
  });

  it('triggers a critical or warning alert when value overflows threshold', () => {
    const cpuRule = dummyRules.find(r => r.metric === 'cpuUsage')!;
    const activeAlerts: TriggeredAlert[] = [];

    const result = evaluateTelemetryRule(cpuRule, 85, activeAlerts);
    expect(result.trigger).toBe(true);
    expect(result.alert).toBeDefined();
    expect(result.alert?.metric).toBe('cpuUsage');
    expect(result.alert?.value).toBe(85);
    expect(result.alert?.severity).toBe('warning');
    expect(result.alert?.status).toBe('active');
  });

  it('does not trigger a new alert if an active instance for this rule is already running', () => {
    const cpuRule = dummyRules.find(r => r.metric === 'cpuUsage')!;
    const activeAlerts: TriggeredAlert[] = [
      {
        id: "al-mock",
        ruleId: "r-1",
        metric: "cpuUsage",
        value: 82,
        timestamp: new Date().toISOString(),
        message: "Overworked",
        status: "active",
        severity: "warning"
      }
    ];

    const result = evaluateTelemetryRule(cpuRule, 88, activeAlerts);
    expect(result.trigger).toBe(false);
  });

  it('marks active rules as resolved when metrics return inside boundaries', () => {
    const cpuRule = dummyRules.find(r => r.metric === 'cpuUsage')!;
    const activeAlerts: TriggeredAlert[] = [
      {
        id: "al-mock",
        ruleId: "r-1",
        metric: "cpuUsage",
        value: 85,
        timestamp: new Date().toISOString(),
        message: "Overworked",
        status: "active",
        severity: "warning"
      }
    ];

    const result = evaluateTelemetryRule(cpuRule, 70, activeAlerts);
    expect(result.trigger).toBe(false);
    expect(result.resolved).toBe(true);
  });
});

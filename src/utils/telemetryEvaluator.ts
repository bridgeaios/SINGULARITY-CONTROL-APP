export interface AlertRule {
  id: string;
  metric: string;
  displayName: string;
  threshold: number;
  operator: 'gt' | 'lt';
  unit: string;
  enabled: boolean;
  severity: 'warning' | 'critical';
}

export interface TriggeredAlert {
  id: string;
  ruleId: string;
  metric: string;
  value: number;
  timestamp: string;
  message: string;
  status: 'active' | 'resolved';
  severity: 'warning' | 'critical';
}

/**
 * Checks whether a single telemetry value breaches a configured alert rule,
 * and outputs a newly triggered alert if applicable.
 */
export function evaluateTelemetryRule(
  rule: AlertRule,
  val: number,
  activeAlerts: TriggeredAlert[]
): { trigger: boolean; alert?: TriggeredAlert; resolved?: boolean } {
  if (!rule.enabled) return { trigger: false };
  
  const isTriggered = rule.operator === 'gt' ? (val > rule.threshold) : (val < rule.threshold);
  const existingActive = activeAlerts.find(a => a.ruleId === rule.id && a.status === 'active');

  if (isTriggered && !existingActive) {
    return {
      trigger: true,
      alert: {
        id: "al-" + Math.floor(102 + Math.random() * 899),
        ruleId: rule.id,
        metric: rule.metric,
        value: val,
        timestamp: new Date().toISOString(),
        message: `${rule.displayName} has breached limit with a value of ${val}${rule.unit} (Threshold: ${rule.threshold}${rule.unit}).`,
        status: 'active',
        severity: rule.severity
      }
    };
  } else if (!isTriggered && existingActive) {
    return { trigger: false, resolved: true };
  }
  
  return { trigger: false };
}

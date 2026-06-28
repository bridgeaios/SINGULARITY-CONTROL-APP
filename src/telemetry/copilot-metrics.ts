export interface CopilotMetric {
  copilotId: string;
  latencyMs: number;
  success: boolean;
  costEstimate: number;
  merkleRoot: string;
  timestamp: string;
}

export const metricsStream: CopilotMetric[] = [];

export function recordCopilotMetric(metric: CopilotMetric) {
  metricsStream.push(metric);
  if (metricsStream.length > 1000) {
    metricsStream.shift();
  }
}

export function getCopilotMetrics(copilotId: string): CopilotMetric[] {
  return metricsStream.filter((m) => m.copilotId === copilotId);
}

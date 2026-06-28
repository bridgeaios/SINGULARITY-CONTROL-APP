import { getQueueStatus } from "../lib/queue.js";

export interface RuntimeSummary {
  service: string;
  mode: "production" | "preview" | "live";
  protocol: string;
  port: number;
  uptime: number;
  timestamp: string;
  cpu: number;
  memory: number;
  queue: {
    mode: "memory" | "redis";
    redisAvailable: boolean;
    queueNames: string[];
    backend: "memory" | "redis";
  };
  health: string;
}

export function getRuntimeSummary(): RuntimeSummary {
  const isProd = process.env.NODE_ENV === "production";
  const PORT = Number(process.env.PORT) || 8080;
  const queueStatus = getQueueStatus();

  const mem = process.memoryUsage();

  return {
    service: "god-mode-topology",
    mode: "production",
    protocol: "http",
    port: PORT,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    cpu: 12.4, // Mock CPU percentage
    memory: Math.round(mem.rss / 1024 / 1024), // MB
    queue: {
      mode: queueStatus.backend as "memory" | "redis",
      redisAvailable: queueStatus.redisAvailable,
      queueNames: queueStatus.queueNames,
      backend: queueStatus.backend as "memory" | "redis",
    },
    health: `http://localhost:${PORT}/api/health`,
  };
}

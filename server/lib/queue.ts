/**
 * Bridge AI OS Queue Layer
 * Implements a memory-first fallback for task orchestration.
 */

export interface QueueStatus {
  backend: "memory" | "redis" | "unavailable";
  redisAvailable: boolean;
  queueNames: string[];
}

export function getQueueStatus(): QueueStatus {
  const redisUrl = process.env.REDIS_URL;
  const isRedisConfigured = !!redisUrl && redisUrl.length > 0;

  // In this implementation, memory fallback is always available if redis is not
  // 'unavailable' would be if even memory was failing (not possible in this context)

  return {
    backend: isRedisConfigured ? "redis" : "memory",
    redisAvailable: isRedisConfigured,
    queueNames: ["agent", "goal", "architect"],
  };
}

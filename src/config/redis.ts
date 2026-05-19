import Redis from "ioredis";
import { createLogger } from "./logger";

const log = createLogger("redis");

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(): Redis {
  const client = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });

  client.on("error", (err) => {
    log.error("Connection error", { error: err.message });
  });

  client.on("connect", () => {
    log.info("Connected");
  });

  client.connect().catch((err) => {
    log.error("Failed to connect", { error: err.message });
  });

  return client;
}

export const redis = globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

export const FEEDS_CACHE_KEY = "feeds:all";
export const FEEDS_CACHE_TTL = 60;

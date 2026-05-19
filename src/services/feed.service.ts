import { type Feed } from "@prisma/client";
import { prisma } from "../config/db";
import { createLogger } from "../config/logger";
import { redis, FEEDS_CACHE_KEY, FEEDS_CACHE_TTL } from "../config/redis";

const log = createLogger("feed");

export type FeedSource = "cache" | "db";

export interface GetAllFeedsResult {
  feeds: Feed[];
  source: FeedSource;
}

export interface CreateFeedInput {
  title: string;
  content: string;
  author: string;
}

async function isRedisAvailable(): Promise<boolean> {
  try {
    return redis.status === "ready" || redis.status === "connect";
  } catch {
    return false;
  }
}

export async function getAllFeeds(): Promise<GetAllFeedsResult> {
  if (await isRedisAvailable()) {
    try {
      const cached = await redis.get(FEEDS_CACHE_KEY);
      if (cached) {
        return {
          feeds: JSON.parse(cached) as Feed[],
          source: "cache",
        };
      }
    } catch (err) {
      log.warn("Cache read failed", { error: (err as Error).message });
    }
  }

  const feeds = await prisma.feed.findMany({
    orderBy: { createdAt: "desc" },
  });

  if (await isRedisAvailable()) {
    try {
      await redis.setex(FEEDS_CACHE_KEY, FEEDS_CACHE_TTL, JSON.stringify(feeds));
    } catch (err) {
      log.warn("Cache write failed", { error: (err as Error).message });
    }
  }

  return { feeds, source: "db" };
}

export async function createFeed(input: CreateFeedInput): Promise<Feed> {
  const feed = await prisma.feed.create({
    data: input,
  });

  if (await isRedisAvailable()) {
    try {
      await redis.del(FEEDS_CACHE_KEY);
    } catch (err) {
      log.warn("Cache invalidation failed", { error: (err as Error).message });
    }
  }

  return feed;
}

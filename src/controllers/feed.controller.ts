import { type Request, type Response } from "express";
import { createLogger } from "../config/logger";
import { AppError } from "../middleware/errorHandler";
import * as feedService from "../services/feed.service";
import { emitNewFeed } from "../socket/feedSocket";

const log = createLogger("feed");

export async function getFeed(_req: Request, res: Response): Promise<void> {
  const { feeds, source } = await feedService.getAllFeeds();
  log.debug("Fetched feeds", { count: feeds.length, source });

  res.status(200).json({
    success: true,
    data: feeds,
    source,
  });
}

export async function createFeed(req: Request, res: Response): Promise<void> {
  const { title, content, author } = req.body;

  if (!title || !content || !author) {
    throw new AppError("title, content, and author are required", 400);
  }

  const feed = await feedService.createFeed({ title, content, author });
  emitNewFeed(feed);
  log.info("Feed created", { feedId: feed.id, author });

  res.status(201).json({
    success: true,
    data: feed,
  });
}

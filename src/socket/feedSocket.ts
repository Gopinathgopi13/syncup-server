import { type Server as HttpServer } from "http";
import { Server, type Socket } from "socket.io";
import { type Feed } from "@prisma/client";
import { createLogger } from "../config/logger";

const log = createLogger("socket");

let io: Server | null = null;

const lastEmitted = new Map<string, number>();
const DUPLICATE_WINDOW_MS = 1000;

export function initFeedSocket(httpServer: HttpServer): Server {
  const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";

  io = new Server(httpServer, {
    cors: {
      origin: frontendUrl,
      methods: ["GET", "POST"],
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on("connection", (socket: Socket) => {
    log.info("Client connected", { socketId: socket.id });
    socket.join("feed");

    socket.on("disconnect", () => {
      log.info("Client disconnected", { socketId: socket.id });
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.IO not initialized. Call initFeedSocket first.");
  }
  return io;
}

export function emitNewFeed(feed: Feed): boolean {
  const now = Date.now();
  const lastTime = lastEmitted.get(feed.id);

  if (lastTime !== undefined && now - lastTime < DUPLICATE_WINDOW_MS) {
    log.debug("Skipping duplicate emit", { feedId: feed.id });
    return false;
  }

  lastEmitted.set(feed.id, now);

  for (const [id, time] of lastEmitted.entries()) {
    if (now - time > DUPLICATE_WINDOW_MS) {
      lastEmitted.delete(id);
    }
  }

  getIO().to("feed").emit("new_feed", feed);
  log.info("Emitted new_feed", { feedId: feed.id });
  return true;
}

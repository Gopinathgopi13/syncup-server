import "dotenv/config";
import "express-async-errors";
import express from "express";
import cors from "cors";
import http from "http";
import feedRoutes from "./routes/feed.routes";
import { errorHandler } from "./middleware/errorHandler";
import { initFeedSocket } from "./socket/feedSocket";
import { createLogger } from "./config/logger";

const log = createLogger("server");

const app = express();
const PORT = process.env.PORT ?? 4000;
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, message: "SyncUp API is running" });
});

app.use("/feed", feedRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorHandler);

const httpServer = http.createServer(app);
initFeedSocket(httpServer);

httpServer.listen(PORT, () => {
  log.info("SyncUp API listening", { port: PORT });
});

import { type Request, type Response, type NextFunction } from "express";
import { createLogger } from "../config/logger";

const log = createLogger("error");

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isDev = process.env.NODE_ENV === "development";

  if (err instanceof AppError) {
    log.warn(err.message, { statusCode: err.statusCode });
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(isDev && { stack: err.stack }),
    });
    return;
  }

  log.error(err.message, { stack: err.stack });

  res.status(500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(isDev && { stack: err.stack }),
  });
}

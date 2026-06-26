import { Request, Response, NextFunction } from "express";
import { err } from "../lib/response";

export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error("Unhandled error:", error);
  err(res, "Internal server error", 500);
}

export function notFoundHandler(req: Request, res: Response): void {
  err(res, `Route not found: ${req.method} ${req.path}`, 404);
}

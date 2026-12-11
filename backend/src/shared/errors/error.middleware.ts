import type { ErrorRequestHandler } from "express";
import { AppError } from "./app-error.js";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
    });
  }

  console.error("Unexpected error:", error);

  return res.status(500).json({
    message: "Internal server error",
  });
};

import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRouter from "./modules/auth/auth.routes.js";
import { errorMiddleware } from "./shared/errors/error.middleware.js";

import { env } from "./config/env.js";
import { pool } from "./config/database.js";

import eventsRouter from "./modules/events/events.routes.js";
import bookingsRouter from "./modules/bookings/bookings.routes.js";
import bookingManagementRouter from "./modules/bookings/booking-management.routes.js";

export const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Ticket Booking API is running",
  });
});

app.get("/api/ready", async (_req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "Application and database are ready",
    });
  } catch (error) {
    console.error("Database readiness check failed:", error);

    res.status(503).json({
      success: false,
      message: "Database is unavailable",
    });
  }
});


app.use("/api/auth", authRouter);

app.use("/api/events", eventsRouter);

app.use("/api/events", bookingsRouter);

app.use("/api/bookings", bookingManagementRouter);

app.use(errorMiddleware);

export default app;
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../../src/shared/errors/app-error.js";
import express from "express";
import request from "supertest";

const { cancelBookingMock, verifyMock } = vi.hoisted(() => ({
  cancelBookingMock: vi.fn(),
  verifyMock: vi.fn(),
}));

vi.mock("../../src/modules/bookings/bookings.service.js", () => ({
  createBooking: vi.fn(),
  getUserBookings: vi.fn(),
  cancelBooking: cancelBookingMock,
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: verifyMock,
  },
}));

import bookingManagementRouter from "../../src/modules/bookings/booking-management.routes.js";
import { errorMiddleware } from "../../src/shared/errors/error.middleware.js";

const app = express();

app.use(express.json());
app.use("/api/bookings", bookingManagementRouter);
app.use(errorMiddleware);

describe("POST /api/bookings/:id/cancel", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    verifyMock.mockReturnValue({
      sub: "user-1",
      role: "CUSTOMER",
    });
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .post("/api/bookings/booking-1/cancel");

    expect(response.status).toBe(401);
    expect(cancelBookingMock).not.toHaveBeenCalled();
  });

  it("should cancel the authenticated user's booking", async () => {
    const cancelledBooking = {
      id: "booking-1",
      userId: "user-1",
      eventId: "event-1",
      tickets: 2,
      status: "CANCELLED",
    };

    cancelBookingMock.mockResolvedValueOnce(cancelledBooking);

    const response = await request(app)
      .post("/api/bookings/booking-1/cancel")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Booking cancelled successfully",
      booking: cancelledBooking,
    });

    expect(cancelBookingMock).toHaveBeenCalledWith(
      "user-1",
      "booking-1",
    );
  });

  it("should return 404 when the booking does not exist or belongs to another user", async () => {
    cancelBookingMock.mockRejectedValueOnce(
  new AppError("Booking not found", 404)
);

    const response = await request(app)
      .post("/api/bookings/booking-1/cancel")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(404);
  });

  it("should return 409 when the booking cannot be cancelled", async () => {
    cancelBookingMock.mockRejectedValueOnce(
  new AppError("Booking is already cancelled", 409)
);

    const response = await request(app)
      .post("/api/bookings/booking-1/cancel")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(409);
  });

  it("should return 500 for unexpected errors", async () => {
    cancelBookingMock.mockRejectedValueOnce(
      new Error("Database connection failed"),
    );

    const response = await request(app)
      .post("/api/bookings/booking-1/cancel")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(500);
  });
});
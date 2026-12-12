import { beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import { AppError } from "../../src/shared/errors/app-error.js";
import { errorMiddleware } from "../../src/shared/errors/error.middleware.js";

const { createBookingMock, verifyMock } = vi.hoisted(() => ({
  createBookingMock: vi.fn(),
  verifyMock: vi.fn(),
}));

vi.mock("../../src/modules/bookings/bookings.service.js", () => ({
  createBooking: createBookingMock,
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: verifyMock,
  },
}));

import bookingsRouter from "../../src/modules/bookings/bookings.routes.js";

describe("POST /api/events/:id/book", () => {
  const userId = "user-123";
  const eventId = "event-123";

  const booking = {
    id: "booking-123",
    userId,
    eventId,
    tickets: 2,
    unitPrice: "500.00",
    totalPrice: "1000.00",
    status: "CONFIRMED",
  };

  const app = express();

  app.use(express.json());
  app.use("/api/events", bookingsRouter);
  app.use(errorMiddleware);

  beforeEach(() => {
    vi.clearAllMocks();

    verifyMock.mockReturnValue({
      sub: userId,
      role: "CUSTOMER",
    });
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
    expect(createBookingMock).not.toHaveBeenCalled();
  });

  it("should reject invalid booking quantities", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", "Bearer valid-token")
      .send({ tickets: 0 });

    expect(response.status).toBe(400);
    expect(createBookingMock).not.toHaveBeenCalled();
  });

  it("should reject userId supplied in the request body", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", "Bearer valid-token")
      .send({
        tickets: 2,
        userId: "another-user",
      });

    expect(response.status).toBe(400);
    expect(createBookingMock).not.toHaveBeenCalled();
  });

  it("should create a booking for the authenticated user", async () => {
    createBookingMock.mockResolvedValue(booking);

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", "Bearer valid-token")
      .send({ tickets: 2 });

    expect(response.status).toBe(201);

    expect(createBookingMock).toHaveBeenCalledWith(
      userId,
      eventId,
      2,
    );

    expect(response.body).toEqual({
      message: "Booking successful",
      booking,
    });
  });

  it("should return a conflict when inventory is insufficient", async () => {
    createBookingMock.mockRejectedValue(
      new AppError("Not enough seats available", 409),
    );

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", "Bearer valid-token")
      .send({ tickets: 2 });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Not enough seats available");
  });

  it("should return 404 when the event does not exist", async () => {
    createBookingMock.mockRejectedValue(
      new AppError("Event not found", 404),
    );

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", "Bearer valid-token")
      .send({ tickets: 2 });

    expect(response.status).toBe(404);
  });

  it("should return 500 for unexpected errors", async () => {
    createBookingMock.mockRejectedValue(
      new Error("Unexpected database error"),
    );

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", "Bearer valid-token")
      .send({ tickets: 2 });

    expect(response.status).toBe(500);
  });
});
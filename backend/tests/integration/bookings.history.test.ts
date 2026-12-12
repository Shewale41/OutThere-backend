import { beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";

const { getUserBookingsMock, createBookingMock, verifyMock } = vi.hoisted(
  () => ({
    getUserBookingsMock: vi.fn(),
    createBookingMock: vi.fn(),
    verifyMock: vi.fn(),
  }),
);

vi.mock("../../src/modules/bookings/bookings.service.js", () => ({
  getUserBookings: getUserBookingsMock,
  createBooking: createBookingMock,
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

describe("GET /api/bookings/me", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    verifyMock.mockReturnValue({
      sub: "user-1",
      role: "CUSTOMER",
    });
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app).get("/api/bookings/me");

    expect(response.status).toBe(401);
    expect(getUserBookingsMock).not.toHaveBeenCalled();
  });

  it("should return the authenticated user's bookings", async () => {
    const mockBookings = [
      {
        id: "booking-1",
        userId: "user-1",
        eventId: "event-1",
        eventName: "Tech Conference",
        venue: "Pune",
        eventDate: new Date("2026-12-20T10:00:00Z"),
        tickets: 2,
        unitPrice: "500.00",
        totalPrice: "1000.00",
        status: "CONFIRMED",
        bookedAt: new Date("2026-12-10T10:00:00Z"),
      },
    ];

    getUserBookingsMock.mockResolvedValueOnce(mockBookings);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      bookings: expect.arrayContaining([
        expect.objectContaining({
          id: "booking-1",
          eventName: "Tech Conference",
          tickets: 2,
          status: "CONFIRMED",
        }),
      ]),
    });

    expect(getUserBookingsMock).toHaveBeenCalledWith("user-1");
  });

  it("should return an empty array when the user has no bookings", async () => {
    getUserBookingsMock.mockResolvedValueOnce([]);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ bookings: [] });
  });

  it("should return 500 when an unexpected error occurs", async () => {
    getUserBookingsMock.mockRejectedValueOnce(
      new Error("Database connection failed"),
    );

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(500);
  });
});
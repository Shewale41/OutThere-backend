import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../../src/shared/errors/app-error.js";

const { createBookingMock } = vi.hoisted(() => ({
  createBookingMock: vi.fn(),
}));

vi.mock("../../src/modules/bookings/bookings.repository.js", () => ({
  createBooking: createBookingMock,
}));

import { createBooking } from "../../src/modules/bookings/bookings.service.js";

describe("createBooking service", () => {
  const userId = "user-123";
  const eventId = "event-123";
  const tickets = 2;

  const booking = {
    id: "booking-123",
    userId,
    eventId,
    tickets,
    unitPrice: "500.00",
    totalPrice: "1000.00",
    status: "CONFIRMED",
    bookedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should delegate booking creation to the repository", async () => {
    createBookingMock.mockResolvedValue(booking);

    const result = await createBooking(userId, eventId, tickets);

    expect(createBookingMock).toHaveBeenCalledWith(
      userId,
      eventId,
      tickets,
    );
    expect(result).toEqual(booking);
  });

  it("should propagate repository errors", async () => {
    createBookingMock.mockRejectedValue(
      new Error("Database connection failed"),
    );

    await expect(
      createBooking(userId, eventId, tickets),
    ).rejects.toThrow("Database connection failed");
  });

  it("should propagate application errors without changing their status", async () => {
    const error = new AppError("Not enough seats available", 409);

    createBookingMock.mockRejectedValue(error);

    await expect(
      createBooking(userId, eventId, tickets),
    ).rejects.toMatchObject({
      message: "Not enough seats available",
      statusCode: 409,
    });
  });
});
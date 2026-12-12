import { beforeEach, describe, expect, it, vi } from "vitest";

const { cancelBookingMock } = vi.hoisted(() => ({
  cancelBookingMock: vi.fn(),
}));

vi.mock("../../src/modules/bookings/bookings.repository.js", () => ({
  cancelBooking: cancelBookingMock,
}));

import { cancelBooking } from "../../src/modules/bookings/bookings.service.js";

describe("cancelBooking service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should cancel the booking for the given user", async () => {
    const mockBooking = {
      id: "booking-1",
      userId: "user-1",
      eventId: "event-1",
      tickets: 2,
      unitPrice: "500.00",
      totalPrice: "1000.00",
      status: "CANCELLED",
      bookedAt: new Date("2026-12-10T10:00:00Z"),
    };

    cancelBookingMock.mockResolvedValueOnce(mockBooking);

    const result = await cancelBooking("user-1", "booking-1");

    expect(result).toEqual(mockBooking);

    expect(cancelBookingMock).toHaveBeenCalledWith(
      "user-1",
      "booking-1",
    );

    expect(cancelBookingMock).toHaveBeenCalledTimes(1);
  });

  it("should propagate repository errors", async () => {
    cancelBookingMock.mockRejectedValueOnce(
      new Error("Database connection failed"),
    );

    await expect(
      cancelBooking("user-1", "booking-1"),
    ).rejects.toThrow("Database connection failed");
  });

  it("should propagate business errors from the repository", async () => {
    const error = Object.assign(
      new Error("Booking is already cancelled"),
      { statusCode: 409 },
    );

    cancelBookingMock.mockRejectedValueOnce(error);

    await expect(
      cancelBooking("user-1", "booking-1"),
    ).rejects.toMatchObject({
      statusCode: 409,
    });
  });
});
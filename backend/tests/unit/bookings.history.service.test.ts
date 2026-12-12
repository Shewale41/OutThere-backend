import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUserBookingsMock } = vi.hoisted(() => ({
  getUserBookingsMock: vi.fn(),
}));

vi.mock("../../src/modules/bookings/bookings.repository.js", () => ({
  getUserBookings: getUserBookingsMock,
}));

import { getUserBookings } from "../../src/modules/bookings/bookings.service.js";

describe("getUserBookings service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should retrieve bookings for the given user", async () => {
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

    const result = await getUserBookings("user-1");

    expect(result).toEqual(mockBookings);
    expect(getUserBookingsMock).toHaveBeenCalledWith("user-1");
    expect(getUserBookingsMock).toHaveBeenCalledTimes(1);
  });

  it("should return an empty array when the user has no bookings", async () => {
    getUserBookingsMock.mockResolvedValueOnce([]);

    const result = await getUserBookings("user-1");

    expect(result).toEqual([]);
  });

  it("should propagate repository errors", async () => {
    getUserBookingsMock.mockRejectedValueOnce(
      new Error("Database connection failed"),
    );

    await expect(getUserBookings("user-1")).rejects.toThrow(
      "Database connection failed",
    );
  });
});
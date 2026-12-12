import { beforeEach, describe, expect, it, vi } from "vitest";

const { queryMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  pool: {
    query: queryMock,
  },
}));

import { getUserBookings } from "../../src/modules/bookings/bookings.repository.js";

describe("getUserBookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch bookings belonging to the given user", async () => {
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

    queryMock.mockResolvedValueOnce({
      rows: mockBookings,
    });

    const result = await getUserBookings("user-1");

    expect(result).toEqual(mockBookings);
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining("WHERE b.user_id = $1"),
      ["user-1"],
    );
  });

  it("should join bookings with events to retrieve event details", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] });

    await getUserBookings("user-1");

    const sql = queryMock.mock.calls[0][0] as string;

    expect(sql).toContain("JOIN events");
    expect(sql).toContain('e.name AS "eventName"');
    expect(sql).toContain("venue");
    expect(sql).toContain("event_date");
  });

  it("should return bookings in descending booking date order", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] });

    await getUserBookings("user-1");

    const sql = queryMock.mock.calls[0][0] as string;

    expect(sql).toMatch(/ORDER BY b\.booked_at DESC/i);
  });

  it("should return an empty array when the user has no bookings", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] });

    const result = await getUserBookings("user-1");

    expect(result).toEqual([]);
  });

  it("should propagate database errors", async () => {
    const databaseError = new Error("Database connection failed");

    queryMock.mockRejectedValueOnce(databaseError);

    await expect(getUserBookings("user-1")).rejects.toThrow(
      "Database connection failed",
    );
  });
});
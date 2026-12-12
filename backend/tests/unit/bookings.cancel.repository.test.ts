import { beforeEach, describe, expect, it, vi } from "vitest";

const { queryMock, connectMock, releaseMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  connectMock: vi.fn(),
  releaseMock: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  pool: {
    connect: connectMock,
  },
}));

import { cancelBooking } from "../../src/modules/bookings/bookings.repository.js";

describe("cancelBooking repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    connectMock.mockResolvedValue({
      query: queryMock,
      release: releaseMock,
    });
  });

  it("should cancel a booking and restore event inventory", async () => {
    const cancelledBooking = {
      id: "booking-1",
      userId: "user-1",
      eventId: "event-1",
      tickets: 2,
      unitPrice: "500.00",
      totalPrice: "1000.00",
      status: "CANCELLED",
      bookedAt: new Date("2026-12-10T10:00:00Z"),
    };

    queryMock
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({
        rows: [{ eventId: "event-1" }],
      }) // Initial booking lookup
      .mockResolvedValueOnce({
        rows: [
          {
            id: "event-1",
            eventDate: new Date("2099-12-20T10:00:00Z"),
          },
        ],
      }) // Lock event
      .mockResolvedValueOnce({
        rows: [
          {
            ...cancelledBooking,
            userId: "user-1",
            status: "CONFIRMED",
          },
        ],
      }) // Lock booking
      .mockResolvedValueOnce({
        rows: [cancelledBooking],
        rowCount: 1,
      }) // Update booking
      .mockResolvedValueOnce({
        rows: [],
        rowCount: 1,
      }) // Restore inventory
      .mockResolvedValueOnce({}); // COMMIT

    const result = await cancelBooking("user-1", "booking-1");

    expect(result).toEqual(cancelledBooking);

    const queries = queryMock.mock.calls.map(([sql]) => sql);

    expect(queries[0]).toBe("BEGIN");

    expect(queries[2]).toContain("FOR UPDATE");
    expect(queries[3]).toContain("FOR UPDATE");

    expect(queries[4]).toContain("CANCELLED");
    expect(queries[5]).toContain("available_seats = available_seats +");

    expect(queries[6]).toBe("COMMIT");

    expect(releaseMock).toHaveBeenCalledTimes(1);
  });

  it("should reject cancellation when booking does not exist", async () => {
    queryMock
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rows: [] }) // Booking lookup
      .mockResolvedValueOnce({}); // ROLLBACK

    await expect(
      cancelBooking("user-1", "missing-booking"),
    ).rejects.toMatchObject({
      statusCode: 404,
    });

    expect(queryMock).toHaveBeenCalledTimes(3);
    expect(releaseMock).toHaveBeenCalledTimes(1);
  });

  it("should reject cancellation when the booking belongs to another user", async () => {
    queryMock
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({
        rows: [{ eventId: "event-1" }],
      }) // Booking lookup
      .mockResolvedValueOnce({
        rows: [
          {
            id: "event-1",
            eventDate: new Date("2099-12-20T10:00:00Z"),
          },
        ],
      }) // Lock event
      .mockResolvedValueOnce({
        rows: [
          {
            id: "booking-1",
            userId: "user-2",
            eventId: "event-1",
            tickets: 2,
            status: "CONFIRMED",
          },
        ],
      }) // Lock booking
      .mockResolvedValueOnce({}); // ROLLBACK

    await expect(
      cancelBooking("user-1", "booking-1"),
    ).rejects.toMatchObject({
      statusCode: 404,
    });

    expect(releaseMock).toHaveBeenCalledTimes(1);
  });

  it("should reject cancellation of an already cancelled booking", async () => {
    queryMock
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({
        rows: [{ eventId: "event-1" }],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: "event-1",
            eventDate: new Date("2099-12-20T10:00:00Z"),
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: "booking-1",
            userId: "user-1",
            eventId: "event-1",
            tickets: 2,
            status: "CANCELLED",
          },
        ],
      })
      .mockResolvedValueOnce({}); // ROLLBACK

    await expect(
      cancelBooking("user-1", "booking-1"),
    ).rejects.toMatchObject({
      statusCode: 409,
    });

    expect(releaseMock).toHaveBeenCalledTimes(1);
  });

  it("should reject cancellation after the event has started", async () => {
    queryMock
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({
        rows: [{ eventId: "event-1" }],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: "event-1",
            eventDate: new Date("2020-12-20T10:00:00Z"),
          },
        ],
      })
      .mockResolvedValueOnce({
  rows: [
    {
      id: "booking-1",
      userId: "user-1",
      eventId: "event-1",
      tickets: 2,
      status: "CONFIRMED",
    },
  ],
}) // Lock booking
.mockResolvedValueOnce({}); // ROLLBACK

    await expect(
      cancelBooking("user-1", "booking-1"),
    ).rejects.toMatchObject({
      statusCode: 409,
    });

    expect(releaseMock).toHaveBeenCalledTimes(1);
  });
});
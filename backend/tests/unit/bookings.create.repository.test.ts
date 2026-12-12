import { beforeEach, describe, expect, it, vi } from "vitest";
import { createBooking } from "../../src/modules/bookings/bookings.repository.js";

const { queryMock, releaseMock, connectMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  releaseMock: vi.fn(),
  connectMock: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  pool: {
    connect: connectMock,
  },
}));

describe("createBooking repository", () => {
  const eventId = "event-123";
  const userId = "user-123";
  const tickets = 2;

  const event = {
    id: eventId,
    eventDate: new Date(Date.now() + 86400000),
    ticketPrice: "500.00",
    availableSeats: 10,
  };

  const booking = {
    id: "booking-123",
    userId,
    eventId,
    tickets,
    unitPrice: "500.00",
    totalPrice: "1000.00",
    status: "CONFIRMED",
  };

  beforeEach(() => {
    vi.clearAllMocks();

    connectMock.mockResolvedValue({
      query: queryMock,
      release: releaseMock,
    });
  });

  it("should create a booking inside a transaction", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [], rowCount: null }) // BEGIN
      .mockResolvedValueOnce({ rows: [event], rowCount: 1 }) // SELECT
      .mockResolvedValueOnce({ rows: [], rowCount: 1 }) // UPDATE
      .mockResolvedValueOnce({ rows: [booking], rowCount: 1 }) // INSERT
      .mockResolvedValueOnce({ rows: [], rowCount: null }); // COMMIT

    const result = await createBooking(userId, eventId, tickets);

    expect(result).toEqual(booking);

    expect(queryMock.mock.calls[0][0]).toBe("BEGIN");
    expect(queryMock.mock.calls[1][0]).toContain("FOR UPDATE");
    expect(queryMock.mock.calls[2][0]).toContain("UPDATE events");
    expect(queryMock.mock.calls[3][0]).toContain("INSERT INTO bookings");
    expect(queryMock.mock.calls[4][0]).toBe("COMMIT");

    expect(releaseMock).toHaveBeenCalledOnce();
  });

  it("should lock the event row before checking availability", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [], rowCount: null })
      .mockResolvedValueOnce({ rows: [event], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [booking], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: null });

    await createBooking(userId, eventId, tickets);

    const selectQuery = queryMock.mock.calls[1][0];

    expect(selectQuery).toContain("FOR UPDATE");
    expect(selectQuery).toContain("available_seats");
  });

  it("should rollback when requested tickets exceed available seats", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [], rowCount: null })
      .mockResolvedValueOnce({
        rows: [{ ...event, availableSeats: 1 }],
        rowCount: 1,
      })
      .mockResolvedValueOnce({ rows: [], rowCount: null }); // ROLLBACK

    await expect(
      createBooking(userId, eventId, tickets),
    ).rejects.toMatchObject({
      statusCode: 409,
    });

    expect(queryMock).toHaveBeenCalledTimes(3);
    expect(queryMock.mock.calls[2][0]).toBe("ROLLBACK");

    expect(releaseMock).toHaveBeenCalledOnce();
  });

  it("should rollback if booking insertion fails", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [], rowCount: null }) // BEGIN
      .mockResolvedValueOnce({ rows: [event], rowCount: 1 }) // SELECT
      .mockResolvedValueOnce({ rows: [], rowCount: 1 }) // UPDATE
      .mockRejectedValueOnce(new Error("Booking insertion failed")) // INSERT
      .mockResolvedValueOnce({ rows: [], rowCount: null }); // ROLLBACK

    await expect(
      createBooking(userId, eventId, tickets),
    ).rejects.toThrow("Booking insertion failed");

    expect(queryMock.mock.calls[4][0]).toBe("ROLLBACK");
    expect(releaseMock).toHaveBeenCalledOnce();
  });
});
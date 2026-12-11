import { describe, it, expect, vi, beforeEach } from "vitest";

const { queryMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  pool: { query: queryMock },
}));

import { updateEvent } from "../../src/modules/events/events.repository.js";

const eventId = "550e8400-e29b-41d4-a716-446655440000";

const input = {
  eventCode: "EVT002",
  name: "Updated Conference",
  venue: "Mumbai",
  category: "Conference",
  eventDate: "2027-08-15T10:00:00.000Z",
  ticketPrice: 750,
  totalSeats: 150,
};

describe("updateEvent repository", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should update event details and preserve booked inventory", async () => {
    const updatedEvent = {
      id: eventId,
      ...input,
      availableSeats: 120,
    };

    queryMock.mockResolvedValue({ rows: [updatedEvent] });

    const result = await updateEvent(eventId, input);

    expect(result).toEqual(updatedEvent);

    const [query, values] = queryMock.mock.calls[0];

    expect(query).toContain("available_seats = available_seats + ($7 - total_seats)");
    expect(query).toContain("AND deleted_at IS NULL");
    expect(query).toContain("WHERE id = $8");

    expect(values).toEqual([
      input.eventCode,
      input.name,
      input.venue,
      input.category,
      input.eventDate,
      input.ticketPrice,
      input.totalSeats,
      eventId,
    ]);
  });

  it("should return null when the event does not exist", async () => {
    queryMock.mockResolvedValue({ rows: [] });

    const result = await updateEvent(eventId, input);

    expect(result).toBeNull();
  });

  it("should propagate database errors", async () => {
    queryMock.mockRejectedValue(new Error("Database failure"));

    await expect(updateEvent(eventId, input)).rejects.toThrow(
      "Database failure"
    );
  });
});
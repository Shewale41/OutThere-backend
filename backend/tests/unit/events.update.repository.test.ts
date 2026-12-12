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
    expect(query).toContain("WHERE id = $10");

    expect(values).toEqual([
      input.eventCode,
      input.name,
      input.venue,
      input.category,
      input.eventDate,
      input.ticketPrice,
      input.totalSeats,
      false,
      null,
      eventId,
    ]);
  });

  it("should set a provided image URL and return it", async () => {
    const imageUrl = "https://example.com/event.jpg";
    queryMock.mockResolvedValue({ rows: [{ id: eventId, ...input, imageUrl }] });

    const result = await updateEvent(eventId, { ...input, imageUrl });
    const [query, values] = queryMock.mock.calls[0] as [string, unknown[]];

    expect(query).toContain('image_url AS "imageUrl"');
    expect(query).toContain("image_url = CASE WHEN $8");
    expect(values).toEqual([
      input.eventCode, input.name, input.venue, input.category,
      input.eventDate, input.ticketPrice, input.totalSeats,
      true, imageUrl, eventId,
    ]);
    expect(result?.imageUrl).toBe(imageUrl);
    expect(query).toContain("available_seats = available_seats + ($7 - total_seats)");
  });

  it("should preserve the image when imageUrl is omitted", async () => {
    queryMock.mockResolvedValue({ rows: [{ id: eventId, ...input, imageUrl: "https://example.com/existing.jpg" }] });

    await updateEvent(eventId, input);
    const [, values] = queryMock.mock.calls[0] as [string, unknown[]];

    expect(values[7]).toBe(false);
    expect(values[8]).toBeNull();
  });

  it("should clear the image when imageUrl is explicitly null", async () => {
    queryMock.mockResolvedValue({ rows: [{ id: eventId, ...input, imageUrl: null }] });

    await updateEvent(eventId, { ...input, imageUrl: null });
    const [, values] = queryMock.mock.calls[0] as [string, unknown[]];

    expect(values[7]).toBe(true);
    expect(values[8]).toBeNull();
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

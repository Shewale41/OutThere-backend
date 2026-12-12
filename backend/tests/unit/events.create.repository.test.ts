
import { describe, it, expect, vi, beforeEach } from "vitest";

const { poolQueryMock } = vi.hoisted(() => ({
  poolQueryMock: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  pool: {
    query: poolQueryMock,
  },
}));

import { createEvent } from "../../src/modules/events/events.repository.js";

describe("Create event repository", () => {
  const eventInput = {
    eventCode: "TECHCONF2027",
    name: "Tech Conference 2027",
    venue: "Pune Convention Centre",
    category: "CONFERENCE",
    eventDate: "2027-06-15T10:00:00.000Z",
    ticketPrice: 999,
    totalSeats: 500,
  };

  const createdEvent = {
    id: "event-123",
    ...eventInput,
    availableSeats: 500,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should insert an event using parameterized SQL", async () => {
    poolQueryMock.mockResolvedValueOnce({
      rows: [createdEvent],
    });

    const result = await createEvent(eventInput);

    expect(poolQueryMock).toHaveBeenCalledOnce();

    const [query, values] = poolQueryMock.mock.calls[0];

    expect(query).toContain("INSERT INTO events");
    expect(query).toContain("RETURNING");
    expect(query).toContain("$1");
    expect(values).toEqual([
      eventInput.eventCode,
      eventInput.name,
      eventInput.venue,
      eventInput.category,
      eventInput.eventDate,
      eventInput.ticketPrice,
      eventInput.totalSeats,
      null,
    ]);

    expect(result).toEqual(createdEvent);
  });

  it("should initialize available seats to total seats", async () => {
    poolQueryMock.mockResolvedValueOnce({
      rows: [createdEvent],
    });

    await createEvent(eventInput);

    const [query] = poolQueryMock.mock.calls[0];

    expect(query).toContain("available_seats");
    expect(query).toContain("total_seats");
  });

  it("should insert and return a provided image URL", async () => {
    const input = { ...eventInput, imageUrl: "https://example.com/event.jpg" };
    const event = { ...createdEvent, imageUrl: input.imageUrl };
    poolQueryMock.mockResolvedValueOnce({ rows: [event] });

    const result = await createEvent(input);
    const [query, values] = poolQueryMock.mock.calls[0];

    expect(query).toContain("image_url");
    expect(values).toEqual([
      input.eventCode,
      input.name,
      input.venue,
      input.category,
      input.eventDate,
      input.ticketPrice,
      input.totalSeats,
      input.imageUrl,
    ]);
    expect(result.imageUrl).toBe(input.imageUrl);
  });

  it("should store NULL when image URL is omitted", async () => {
    poolQueryMock.mockResolvedValueOnce({
      rows: [{ ...createdEvent, imageUrl: null }],
    });

    await createEvent(eventInput);

    const [, values] = poolQueryMock.mock.calls[0];
    expect(values.at(-1)).toBeNull();
  });

  it("should propagate database errors", async () => {
    const databaseError = new Error("Database connection failed");

    poolQueryMock.mockRejectedValueOnce(databaseError);

    await expect(createEvent(eventInput)).rejects.toBe(databaseError);
  });
});

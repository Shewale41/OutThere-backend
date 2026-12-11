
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

  it("should propagate database errors", async () => {
    const databaseError = new Error("Database connection failed");

    poolQueryMock.mockRejectedValueOnce(databaseError);

    await expect(createEvent(eventInput)).rejects.toBe(databaseError);
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";

const { queryMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  pool: {
    query: queryMock,
  },
}));

import { searchEvents } from "../../src/modules/events/events.repository.js";

describe("searchEvents repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return matching upcoming events", async () => {
    const events = [
      {
        id: "event-1",
        eventCode: "EVT001",
        name: "Tech Conference",
        venue: "Pune",
        category: "Conference",
        ticketPrice: "500.00",
        totalSeats: 100,
        availableSeats: 80,
      },
    ];

    queryMock.mockResolvedValue({ rows: events });

    const result = await searchEvents({
      name: "Tech",
      venue: "Pune",
      category: "Conference",
      minPrice: 100,
      maxPrice: 1000,
    });

    expect(result).toEqual(events);
    expect(queryMock).toHaveBeenCalledOnce();

    const [query, values] = queryMock.mock.calls[0] as [
      string,
      unknown[],
    ];

    expect(query).toContain("event_date > NOW()");
    expect(query).toContain("deleted_at IS NULL");
    expect(query).toContain("name ILIKE");
    expect(query).toContain("venue ILIKE");
    expect(query).toContain("category ILIKE");
    expect(query).toContain("ticket_price >=");
    expect(query).toContain("ticket_price <=");
    expect(query).toContain("ORDER BY event_date ASC");

    expect(values).toEqual([
      "%Tech%",
      "%Pune%",
      "%Conference%",
      100,
      1000,
    ]);
  });

  it("should return an empty array when no events match", async () => {
    queryMock.mockResolvedValue({ rows: [] });

    const result = await searchEvents({ name: "Nonexistent" });

    expect(result).toEqual([]);
  });

  it("should support date range filters", async () => {
    queryMock.mockResolvedValue({ rows: [] });

    await searchEvents({
      dateFrom: "2027-01-01T00:00:00.000Z",
      dateTo: "2027-12-31T23:59:59.000Z",
    });

    const [query, values] = queryMock.mock.calls[0] as [
      string,
      unknown[],
    ];

    expect(query).toContain("event_date >=");
    expect(query).toContain("event_date <=");
    expect(values).toEqual([
      "2027-01-01T00:00:00.000Z",
      "2027-12-31T23:59:59.000Z",
    ]);
  });

  it("should propagate database errors", async () => {
    queryMock.mockRejectedValue(new Error("Database failure"));

    await expect(searchEvents({})).rejects.toThrow("Database failure");
  });
});
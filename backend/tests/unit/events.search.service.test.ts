import { describe, it, expect, vi, beforeEach } from "vitest";

const { searchEventsMock } = vi.hoisted(() => ({
  searchEventsMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.repository.js", () => ({
  createEvent: vi.fn(),
  findUpcomingEvents: vi.fn(),
  searchEvents: searchEventsMock,
}));

import { searchEvents } from "../../src/modules/events/events.service.js";

describe("searchEvents service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should pass search filters to the repository", async () => {
    const filters = {
      name: "Tech",
      venue: "Pune",
      category: "Conference",
      minPrice: 100,
      maxPrice: 1000,
    };

    const events = [{ id: "event-1", name: "Tech Conference" }];

    searchEventsMock.mockResolvedValue(events);

    const result = await searchEvents(filters);

    expect(searchEventsMock).toHaveBeenCalledWith(filters);
    expect(result).toEqual(events);
  });

  it("should return an empty array when no events match", async () => {
    searchEventsMock.mockResolvedValue([]);

    const result = await searchEvents({ name: "Unknown" });

    expect(result).toEqual([]);
  });

  it("should propagate repository errors", async () => {
    searchEventsMock.mockRejectedValue(new Error("Database failure"));

    await expect(searchEvents({})).rejects.toThrow("Database failure");
  });
});
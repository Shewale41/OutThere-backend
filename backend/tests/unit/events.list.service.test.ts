
import { describe, it, expect, vi, beforeEach } from "vitest";

const { findUpcomingEventsMock } = vi.hoisted(() => ({
  findUpcomingEventsMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.repository.js", () => ({
  createEvent: vi.fn(),
  findUpcomingEvents: findUpcomingEventsMock,
}));

import { getUpcomingEvents } from "../../src/modules/events/events.service.js";

describe("Get upcoming events service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return upcoming events from the repository", async () => {
    const events = [
      {
        id: "event-1",
        name: "Tech Conference",
        availableSeats: 100,
      },
      {
        id: "event-2",
        name: "Music Festival",
        availableSeats: 50,
      },
    ];

    findUpcomingEventsMock.mockResolvedValueOnce(events);

    const result = await getUpcomingEvents();

    expect(findUpcomingEventsMock).toHaveBeenCalledOnce();
    expect(result).toEqual(events);
  });

  it("should return an empty array when no upcoming events exist", async () => {
    findUpcomingEventsMock.mockResolvedValueOnce([]);

    const result = await getUpcomingEvents();

    expect(result).toEqual([]);
  });

  it("should propagate repository errors", async () => {
    const databaseError = new Error("Database unavailable");

    findUpcomingEventsMock.mockRejectedValueOnce(databaseError);

    await expect(getUpcomingEvents()).rejects.toBe(databaseError);
  });
});

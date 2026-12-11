import { describe, it, expect, vi, beforeEach } from "vitest";

const { deleteEventMock } = vi.hoisted(() => ({
  deleteEventMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.repository.js", () => ({
  createEvent: vi.fn(),
  findUpcomingEvents: vi.fn(),
  searchEvents: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: deleteEventMock,
}));

import { deleteEvent } from "../../src/modules/events/events.service.js";

const eventId = "550e8400-e29b-41d4-a716-446655440000";

describe("deleteEvent service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should delete an event using its ID", async () => {
    deleteEventMock.mockResolvedValue(true);

    const result = await deleteEvent(eventId);

    expect(deleteEventMock).toHaveBeenCalledWith(eventId);
    expect(result).toBeUndefined();
  });

  it("should throw 404 when the event does not exist", async () => {
    deleteEventMock.mockResolvedValue(false);

    await expect(deleteEvent(eventId)).rejects.toMatchObject({
      statusCode: 404,
      message: "Event not found",
    });
  });

  it("should propagate unexpected repository errors", async () => {
    deleteEventMock.mockRejectedValue(new Error("Database failure"));

    await expect(deleteEvent(eventId)).rejects.toThrow(
      "Database failure"
    );
  });
});
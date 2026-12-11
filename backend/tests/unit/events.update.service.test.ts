import { describe, it, expect, vi, beforeEach } from "vitest";

const { updateEventMock } = vi.hoisted(() => ({
  updateEventMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.repository.js", () => ({
  createEvent: vi.fn(),
  findUpcomingEvents: vi.fn(),
  searchEvents: vi.fn(),
  updateEvent: updateEventMock,
}));

import { updateEvent } from "../../src/modules/events/events.service.js";
import { AppError } from "../../src/shared/errors/app-error.js";

const eventId = "550e8400-e29b-41d4-a716-446655440000";

const eventInput = {
  eventCode: "EVT002",
  name: "Updated Tech Conference",
  venue: "Mumbai",
  category: "Conference",
  eventDate: "2027-08-15T10:00:00.000Z",
  ticketPrice: 750,
  totalSeats: 200,
};

describe("updateEvent service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should update an event using the supplied ID and details", async () => {
    const updatedEvent = {
      id: eventId,
      ...eventInput,
    };

    updateEventMock.mockResolvedValue(updatedEvent);

    const result = await updateEvent(eventId, eventInput);

    expect(updateEventMock).toHaveBeenCalledWith(eventId, eventInput);
    expect(result).toEqual(updatedEvent);
  });

  it("should throw 404 when the event does not exist", async () => {
    updateEventMock.mockResolvedValue(null);

    await expect(updateEvent(eventId, eventInput)).rejects.toMatchObject({
      statusCode: 404,
      message: "Event not found",
    });
  });

  it("should throw 409 when the event code already exists", async () => {
    updateEventMock.mockRejectedValue({ code: "23505" });

    await expect(updateEvent(eventId, eventInput)).rejects.toBeInstanceOf(
      AppError
    );

    await expect(updateEvent(eventId, eventInput)).rejects.toMatchObject({
      statusCode: 409,
      message: "Event code already exists",
    });
  });

  it("should propagate unexpected repository errors", async () => {
    updateEventMock.mockRejectedValue(new Error("Database failure"));

    await expect(updateEvent(eventId, eventInput)).rejects.toThrow(
      "Database failure"
    );
  });
});
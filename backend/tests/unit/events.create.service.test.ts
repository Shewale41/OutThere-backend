
import { describe, it, expect, vi, beforeEach } from "vitest";

const { createEventMock } = vi.hoisted(() => ({
  createEventMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.repository.js", () => ({
  createEvent: createEventMock,
}));

import { createEvent as createEventService } from "../../src/modules/events/events.service.js";

describe("Create event service", () => {
  const eventInput = {
    eventCode: "TECHCONF2027",
    name: "Tech Conference 2027",
    venue: "Pune Convention Centre",
    category: "CONFERENCE",
    eventDate: "2027-06-15T10:00:00.000Z",
    ticketPrice: 999,
    totalSeats: 500,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create an event using the repository", async () => {
    const createdEvent = {
      id: "event-123",
      ...eventInput,
      availableSeats: 500,
    };

    createEventMock.mockResolvedValueOnce(createdEvent);

    const result = await createEventService(eventInput);

    expect(createEventMock).toHaveBeenCalledWith(eventInput);
    expect(result).toEqual(createdEvent);
  });

  it("should return a 409 error when the event code already exists", async () => {
    const duplicateError = Object.assign(
      new Error("Duplicate event code"),
      { code: "23505" }
    );

    createEventMock.mockRejectedValueOnce(duplicateError);

    await expect(createEventService(eventInput)).rejects.toMatchObject({
      statusCode: 409,
      message: "Event code already exists",
    });
  });

  it("should propagate unexpected repository errors", async () => {
    const databaseError = new Error("Database connection failed");

    createEventMock.mockRejectedValueOnce(databaseError);

    await expect(createEventService(eventInput)).rejects.toBe(databaseError);
  });
});

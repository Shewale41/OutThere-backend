import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import { AppError } from "../../src/shared/errors/app-error.js";

const { updateEventMock, verifyMock } = vi.hoisted(() => ({
  updateEventMock: vi.fn(),
  verifyMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.service.js", () => ({
  createEvent: vi.fn(),
  getUpcomingEvents: vi.fn(),
  searchEvents: vi.fn(),
  updateEvent: updateEventMock,
  deleteEvent: vi.fn(),
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: verifyMock,
  },
}));

import eventsRouter from "../../src/modules/events/events.routes.js";
import { errorMiddleware } from "../../src/shared/errors/error.middleware.js";

const app = express();
app.use(express.json());
app.use("/api/events", eventsRouter);
app.use(errorMiddleware);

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

describe("PUT /api/events/:id", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    updateEventMock.mockReset();

    verifyMock.mockReturnValue({
      sub: "admin-id",
      role: "ADMIN",
    });

    updateEventMock.mockResolvedValue({
      id: eventId,
      ...eventInput,
    });
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .send(eventInput);

    expect(response.status).toBe(401);
    expect(updateEventMock).not.toHaveBeenCalled();
  });

  it("should reject customers attempting to update events", async () => {
    verifyMock.mockReturnValue({
      sub: "customer-id",
      role: "CUSTOMER",
    });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send(eventInput);

    expect(response.status).toBe(403);
    expect(updateEventMock).not.toHaveBeenCalled();
  });

  it("should update an event for an admin", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send(eventInput);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Event updated successfully");
    expect(response.body.event.id).toBe(eventId);
    expect(updateEventMock).toHaveBeenCalledWith(eventId, eventInput);
  });

  it("should accept and return an image URL", async () => {
    const inputWithImage = {
      ...eventInput,
      imageUrl: "https://example.com/event.jpg",
    };
    updateEventMock.mockResolvedValueOnce({
      id: eventId,
      ...inputWithImage,
    });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send(inputWithImage);

    expect(response.status).toBe(200);
    expect(response.body.event.imageUrl).toBe(inputWithImage.imageUrl);
    expect(updateEventMock).toHaveBeenCalledWith(eventId, inputWithImage);
  });

  it("should accept null to clear an image URL", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send({ ...eventInput, imageUrl: null });

    expect(response.status).toBe(200);
    expect(updateEventMock).toHaveBeenCalledWith(eventId, {
      ...eventInput,
      imageUrl: null,
    });
  });

  it("should reject invalid event details", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send({
        ...eventInput,
        ticketPrice: -100,
      });

    expect(response.status).toBe(400);
    expect(updateEventMock).not.toHaveBeenCalled();
  });

  it("should return 404 when the event does not exist", async () => {
    updateEventMock.mockRejectedValue(
      new AppError("Event not found", 404)
    );

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send(eventInput);

    expect(response.status).toBe(404);
  });

  it("should return 409 when the event code already exists", async () => {
    updateEventMock.mockRejectedValue(
      new AppError("Event code already exists", 409)
    );

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send(eventInput);

    expect(response.status).toBe(409);
  });

  it("should return 500 for unexpected errors", async () => {
    updateEventMock.mockRejectedValue(new Error("Database failure"));

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", "Bearer valid-token")
      .send(eventInput);

    expect(response.status).toBe(500);
  });
});

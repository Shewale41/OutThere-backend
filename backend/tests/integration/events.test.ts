
import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import { AppError } from "../../src/shared/errors/app-error.js";

const { createEventMock, verifyMock } = vi.hoisted(() => ({
  createEventMock: vi.fn(),
  verifyMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.service.js", () => ({
  createEvent: createEventMock,
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: verifyMock,
  },
}));

import {
  authenticate,
  authorize,
} from "../../src/modules/auth/auth.middleware.js";
import { validate } from "../../src/shared/middleware/validate.middleware.js";
import { createEventSchema } from "../../src/modules/events/events.schema.js";
import { errorMiddleware } from "../../src/shared/errors/error.middleware.js";
import { createEvent } from "../../src/modules/events/events.controller.js";

describe("POST /api/events", () => {
  const validEvent = {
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
    ...validEvent,
    imageUrl: null,
    availableSeats: 500,
  };

  const app = express();
  app.use(express.json());

  app.post(
    "/api/events",
    authenticate,
    authorize("ADMIN"),
    validate(createEventSchema),
    createEvent
  );

  app.use(errorMiddleware);

  beforeEach(() => {
    vi.clearAllMocks();
    createEventMock.mockReset();
  });

  it("should return 401 when no token is provided", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent);

    expect(response.status).toBe(401);
  });

  it("should return 403 when a CUSTOMER tries to create an event", async () => {
    verifyMock.mockReturnValue({
      sub: "customer-123",
      role: "CUSTOMER",
    });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer customer-token")
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it("should create an event when an ADMIN submits valid data", async () => {
    verifyMock.mockReturnValue({
      sub: "admin-123",
      role: "ADMIN",
    });

    createEventMock.mockResolvedValueOnce(createdEvent);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(response.body.event.id).toBe("event-123");
    expect(response.body.event.imageUrl).toBeNull();
    expect(createEventMock).toHaveBeenCalledWith(validEvent);
  });

  it("should create an event with an image URL", async () => {
    verifyMock.mockReturnValue({ sub: "admin-123", role: "ADMIN" });
    const eventWithImage = {
      ...validEvent,
      imageUrl: "https://example.com/event.jpg",
    };
    createEventMock.mockResolvedValueOnce({
      id: "event-123",
      ...eventWithImage,
      availableSeats: 500,
    });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send(eventWithImage);

    expect(response.status).toBe(201);
    expect(response.body.event.imageUrl).toBe(eventWithImage.imageUrl);
    expect(createEventMock).toHaveBeenCalledWith(eventWithImage);
  });

  it("should reject invalid event data", async () => {
    verifyMock.mockReturnValue({
      sub: "admin-123",
      role: "ADMIN",
    });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send({ ...validEvent, totalSeats: 0 });

    expect(response.status).toBe(400);
    expect(createEventMock).not.toHaveBeenCalled();
  });

  it("should return 409 for duplicate event codes", async () => {
    verifyMock.mockReturnValue({
      sub: "admin-123",
      role: "ADMIN",
    });

    const duplicateError = new AppError(
      "Event code already exists",
      409
    );

    createEventMock.mockRejectedValueOnce(duplicateError);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send(validEvent);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Event code already exists");
  });

  it("should return 500 for unexpected service errors", async () => {
    verifyMock.mockReturnValue({
      sub: "admin-123",
      role: "ADMIN",
    });

    createEventMock.mockRejectedValueOnce(
      new Error("Unexpected database error")
    );

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send(validEvent);

    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Internal server error");
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";

const { searchEventsMock, verifyMock } = vi.hoisted(() => ({
  searchEventsMock: vi.fn(),
  verifyMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.service.js", () => ({
  createEvent: vi.fn(),
  getUpcomingEvents: vi.fn(),
  searchEvents: searchEventsMock,
  updateEvent: vi.fn(),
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

describe("GET /api/events/search", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    verifyMock.mockReturnValue({
      sub: "customer-id",
      role: "CUSTOMER",
    });

    searchEventsMock.mockResolvedValue([
      {
        id: "event-1",
        eventCode: "EVT001",
        name: "Tech Conference",
        venue: "Pune",
        category: "Conference",
        ticketPrice: "500.00",
        availableSeats: 80,
        imageUrl: null,
      },
    ]);
  });

  it("should allow unauthenticated users to search events", async () => {
  const response = await request(app)
    .get("/api/events/search")
    .query({
      name: "Tech",
      venue: "Pune",
      category: "Conference",
      minPrice: "100",
      maxPrice: "1000",
    });

  expect(response.status).toBe(200);
  expect(response.body.events).toHaveLength(1);
  expect(response.body.events[0].eventCode).toBe("EVT001");
  expect(response.body.events[0].imageUrl).toBeNull();

  expect(searchEventsMock).toHaveBeenCalledWith({
    name: "Tech",
    venue: "Pune",
    category: "Conference",
    minPrice: 100,
    maxPrice: 1000,
  });
});

  it("should return matching events for an authenticated user", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        name: "Tech",
        venue: "Pune",
        category: "Conference",
        minPrice: "100",
        maxPrice: "1000",
      })
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("EVT001");
    expect(response.body.events[0].imageUrl).toBeNull();

    expect(searchEventsMock).toHaveBeenCalledWith({
      name: "Tech",
      venue: "Pune",
      category: "Conference",
      minPrice: 100,
      maxPrice: 1000,
    });
  });

  it("should reject invalid search filters", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ minPrice: "cheap" })
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(400);
    expect(searchEventsMock).not.toHaveBeenCalled();
  });

  it("should return an empty array when no events match", async () => {
    searchEventsMock.mockResolvedValue([]);

    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it("should forward unexpected errors to error middleware", async () => {
    searchEventsMock.mockRejectedValue(new Error("Database failure"));

    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(500);
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";

const { getUpcomingEventsMock, verifyMock } = vi.hoisted(() => ({
  getUpcomingEventsMock: vi.fn(),
  verifyMock: vi.fn(),
}));

vi.mock("../../src/modules/events/events.service.js", () => ({
  createEvent: vi.fn(),
  getUpcomingEvents: getUpcomingEventsMock,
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

describe("GET /api/events", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    verifyMock.mockReturnValue({
      sub: "admin-id",
      role: "ADMIN",
    });

    getUpcomingEventsMock.mockResolvedValue([
      {
        id: "event-1",
        eventCode: "EVT001",
        name: "Tech Conference",
        venue: "Pune",
        category: "Conference",
        eventDate: new Date("2027-06-15T10:00:00.000Z"),
        ticketPrice: "500.00",
        totalSeats: 100,
        availableSeats: 100,
        imageUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  });

  it("should allow unauthenticated users to view upcoming events", async () => {
  const response = await request(app).get("/api/events");

  expect(response.status).toBe(200);
  expect(response.body.events).toHaveLength(1);
  expect(response.body.events[0].eventCode).toBe("EVT001");
  expect(response.body.events[0].imageUrl).toBeNull();
  expect(getUpcomingEventsMock).toHaveBeenCalledOnce();
});

  it("should return upcoming events for an authenticated user", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("EVT001");
    expect(response.body.events[0].imageUrl).toBeNull();
    expect(getUpcomingEventsMock).toHaveBeenCalledOnce();
  });

  
  it("should return an empty array when no upcoming events exist", async () => {
    getUpcomingEventsMock.mockResolvedValue([]);

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });
});

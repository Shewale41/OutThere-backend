
import { describe, it, expect } from "vitest";
import request from "supertest";

import { app } from "../../src/app.js";

describe("Health API", () => {
  it("should return 200 when application is running", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: "Ticket Booking API is running",
    });
  });
});

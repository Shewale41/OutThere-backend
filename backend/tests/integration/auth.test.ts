import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { AppError } from "../../src/shared/errors/app-error.js";

vi.mock("../../src/modules/auth/auth.service.js", () => ({
  registerUser: vi.fn(),
}));

import { registerUser } from "../../src/modules/auth/auth.service.js";
import app from "../../src/app.js";

const mockRegisterUser = vi.mocked(registerUser);

const safeUser = {
  id: "user-123",
  name: "Gopal",
  email: "gopal@example.com",
  role: "CUSTOMER",
  created_at: new Date("2026-12-11T10:00:00.000Z"),
  updated_at: new Date("2026-12-11T10:00:00.000Z"),
};

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a user and returns 201", async () => {
    mockRegisterUser.mockResolvedValue(safeUser);

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Gopal",
        email: "Gopal@Example.com",
        password: "password123",
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      message: "User registered successfully",
      user: {
        id: "user-123",
        name: "Gopal",
        email: "gopal@example.com",
        role: "CUSTOMER",
      },
    });

    expect(response.body.user).not.toHaveProperty("password_hash");

    expect(mockRegisterUser).toHaveBeenCalledWith({
      name: "Gopal",
      email: "gopal@example.com",
      password: "password123",
    });
  });

  it("rejects invalid registration data with 400", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Gopal",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Validation failed");
    expect(response.body.errors).toBeDefined();

    expect(mockRegisterUser).not.toHaveBeenCalled();
  });

  it("returns 409 when email is already registered", async () => {
    mockRegisterUser.mockRejectedValue(
      new AppError("Email is already registered", 409)
    );

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Gopal",
        email: "gopal@example.com",
        password: "password123",
      });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      message: "Email is already registered",
    });
  });

  it("returns 500 for unexpected errors", async () => {
    mockRegisterUser.mockRejectedValue(
      new Error("Database connection failed")
    );

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Gopal",
        email: "gopal@example.com",
        password: "password123",
      });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      message: "Internal server error",
    });
  });
});
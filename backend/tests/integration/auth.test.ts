import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { AppError } from "../../src/shared/errors/app-error.js";
import { loginUser } from "../../src/modules/auth/auth.service.js";

vi.mock("../../src/modules/auth/auth.service.js", () => ({
  registerUser: vi.fn(),
  loginUser: vi.fn(),
}));

import { registerUser } from "../../src/modules/auth/auth.service.js";
import app from "../../src/app.js";

const mockRegisterUser = vi.mocked(registerUser);
const mockLoginUser = vi.mocked(loginUser);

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

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs in a user and returns 200", async () => {
    mockLoginUser.mockResolvedValue({
      token: "mock-jwt-token",
      user: {
        id: "user-123",
        name: "Gopal",
        email: "gopal@example.com",
        role: "CUSTOMER",
      },
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "GOPAL@EXAMPLE.COM",
        password: "password123",
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Login successful",
      token: "mock-jwt-token",
      user: {
        id: "user-123",
        name: "Gopal",
        email: "gopal@example.com",
        role: "CUSTOMER",
      },
    });

    expect(mockLoginUser).toHaveBeenCalledWith({
      email: "gopal@example.com",
      password: "password123",
    });
  });

  it("rejects invalid login data with 400", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "invalid-email",
        password: "",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Validation failed");
    expect(mockLoginUser).not.toHaveBeenCalled();
  });

  it("returns 401 for invalid credentials", async () => {
    mockLoginUser.mockRejectedValue(
      new AppError("Invalid email or password", 401)
    );

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "gopal@example.com",
        password: "wrongpassword",
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid email or password",
    });
  });

  it("returns 500 for unexpected errors", async () => {
    mockLoginUser.mockRejectedValue(
      new Error("Unexpected database error")
    );

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "gopal@example.com",
        password: "password123",
      });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      message: "Internal server error",
    });
  });
});
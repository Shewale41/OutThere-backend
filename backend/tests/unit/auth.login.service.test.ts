import { beforeEach, describe, expect, it, vi } from "vitest";

const { compareMock, signMock, findUserMock } = vi.hoisted(() => ({
  compareMock: vi.fn(),
  signMock: vi.fn(),
  findUserMock: vi.fn(),
}));

vi.mock("bcryptjs", () => ({
  default: {
    compare: compareMock,
  },
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: signMock,
  },
}));

vi.mock("../../src/modules/auth/auth.repository.js", () => ({
  findUserByEmail: findUserMock,
}));

import { loginUser } from "../../src/modules/auth/auth.service.js";
import { AppError } from "../../src/shared/errors/app-error.js";

const existingUser = {
  id: "user-123",
  name: "Gopal",
  email: "gopal@example.com",
  password_hash: "$2b$12$somehashedpassword",
  role: "CUSTOMER",
  created_at: new Date("2026-12-11T10:00:00.000Z"),
  updated_at: new Date("2026-12-11T10:00:00.000Z"),
};

describe("loginUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("finds the user using the provided email", async () => {
    findUserMock.mockResolvedValue(existingUser);
    compareMock.mockResolvedValue(true);
    signMock.mockReturnValue("mock-jwt-token");

    await loginUser({
      email: "gopal@example.com",
      password: "password123",
    });

    expect(findUserMock).toHaveBeenCalledWith(
      "gopal@example.com"
    );
  });

  it("rejects an email that does not exist", async () => {
    findUserMock.mockResolvedValue(null);

    await expect(
      loginUser({
        email: "unknown@example.com",
        password: "password123",
      })
    ).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid email or password",
    });

    expect(compareMock).not.toHaveBeenCalled();
  });

  it("rejects an incorrect password", async () => {
    findUserMock.mockResolvedValue(existingUser);
    compareMock.mockResolvedValue(false);

    await expect(
      loginUser({
        email: "gopal@example.com",
        password: "wrongpassword",
      })
    ).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid email or password",
    });
  });

  it("compares the supplied password against the stored hash", async () => {
    findUserMock.mockResolvedValue(existingUser);
    compareMock.mockResolvedValue(true);
    signMock.mockReturnValue("mock-jwt-token");

    await loginUser({
      email: "gopal@example.com",
      password: "password123",
    });

    expect(compareMock).toHaveBeenCalledWith(
      "password123",
      existingUser.password_hash
    );
  });

  it("generates a JWT with the user's ID and role", async () => {
    findUserMock.mockResolvedValue(existingUser);
    compareMock.mockResolvedValue(true);
    signMock.mockReturnValue("mock-jwt-token");

    await loginUser({
      email: "gopal@example.com",
      password: "password123",
    });

    expect(signMock).toHaveBeenCalledWith(
      {
        sub: "user-123",
        role: "CUSTOMER",
      },
      expect.any(String),
      { expiresIn: "1h" }
    );
  });

  it("returns the token and safe user details", async () => {
    findUserMock.mockResolvedValue(existingUser);
    compareMock.mockResolvedValue(true);
    signMock.mockReturnValue("mock-jwt-token");

    const result = await loginUser({
      email: "gopal@example.com",
      password: "password123",
    });

    expect(result).toEqual({
      token: "mock-jwt-token",
      user: {
        id: "user-123",
        name: "Gopal",
        email: "gopal@example.com",
        role: "CUSTOMER",
      },
    });

    expect(result.user).not.toHaveProperty("password_hash");
  });
});
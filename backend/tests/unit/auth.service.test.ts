
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  hash: vi.fn(),
  createUser: vi.fn(),
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: mocks.hash,
  },
}));

vi.mock("../../src/modules/auth/auth.repository.js", () => ({
  createUser: mocks.createUser,
}));

import { registerUser } from "../../src/modules/auth/auth.service.js";

describe("Auth Service - Registration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const input = {
    name: "Gopal",
    email: "gopal@example.com",
    password: "password123",
  };

  const safeUser = {
    id: "user-123",
    name: "Gopal",
    email: "gopal@example.com",
    role: "CUSTOMER",
    created_at: new Date(),
  };

  it("should hash the password before creating a user", async () => {
    mocks.hash.mockResolvedValue("hashed-password");
    mocks.createUser.mockResolvedValue(safeUser);

    await registerUser(input);

    expect(mocks.hash).toHaveBeenCalledWith(
      input.password,
      12
    );

    expect(mocks.createUser).toHaveBeenCalledWith({
      name: input.name,
      email: input.email,
      passwordHash: "hashed-password",
    });
  });

  it("should return safe user data after registration", async () => {
    mocks.hash.mockResolvedValue("hashed-password");
    mocks.createUser.mockResolvedValue(safeUser);

    const result = await registerUser(input);

    expect(result).toEqual(safeUser);
    expect(result).not.toHaveProperty("password_hash");
  });

  it("should throw a conflict error for duplicate emails", async () => {
    mocks.hash.mockResolvedValue("hashed-password");

    const duplicateError = Object.assign(
      new Error("Duplicate email"),
      {
        code: "23505",
        constraint: "idx_users_email_lower_unique",
      }
    );

    mocks.createUser.mockRejectedValue(duplicateError);

    await expect(registerUser(input)).rejects.toMatchObject({
      statusCode: 409,
      message: "Email is already registered",
    });
  });

  it("should propagate unexpected database errors", async () => {
    mocks.hash.mockResolvedValue("hashed-password");

    const databaseError = new Error("Database connection failed");

    mocks.createUser.mockRejectedValue(databaseError);

    await expect(registerUser(input)).rejects.toThrow(
      "Database connection failed"
    );
  });
});

import type { RegisterInput } from "./auth.schema.js";
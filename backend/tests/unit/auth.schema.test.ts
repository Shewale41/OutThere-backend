
import { describe, it, expect } from "vitest";
import { registerSchema } from "../../src/modules/auth/auth.schema.ts";
import { loginSchema } from "../../src/modules/auth/auth.schema.js";

describe("Registration Schema", () => {
  it("should accept valid registration data", () => {
    const result = registerSchema.safeParse({
      name: "Gopal",
      email: "gopal@example.com",
      password: "password123",
    });

    expect(result.success).toBe(true);
  });

  it("should normalize email to lowercase", () => {
    const result = registerSchema.safeParse({
      name: "Gopal",
      email: "GOPAL@Example.com",
      password: "password123",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.email).toBe("gopal@example.com");
    }
  });

  it("should reject an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Gopal",
      email: "invalid-email",
      password: "password123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject passwords shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Gopal",
      email: "gopal@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it("should reject an empty name", () => {
    const result = registerSchema.safeParse({
      name: "   ",
      email: "gopal@example.com",
      password: "password123",
    });

    expect(result.success).toBe(false);
  });

  it("should not allow users to provide their own role", () => {
    const result = registerSchema.safeParse({
      name: "Gopal",
      email: "gopal@example.com",
      password: "password123",
      role: "ADMIN",
    });

    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts valid login data", () => {
    const result = loginSchema.safeParse({
      email: "gopal@example.com",
      password: "password123",
    });

    expect(result.success).toBe(true);
  });

  it("normalizes email to lowercase", () => {
    const result = loginSchema.safeParse({
      email: "GOPAL@EXAMPLE.COM",
      password: "password123",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.email).toBe("gopal@example.com");
    }
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "invalid-email",
      password: "password123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "gopal@example.com",
      password: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects additional fields", () => {
    const result = loginSchema.safeParse({
      email: "gopal@example.com",
      password: "password123",
      role: "ADMIN",
    });

    expect(result.success).toBe(false);
  });
});
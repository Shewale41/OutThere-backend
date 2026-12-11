import { beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import { errorMiddleware } from "../../src/shared/errors/error.middleware.js";

const { verifyMock } = vi.hoisted(() => ({
  verifyMock: vi.fn(),
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: verifyMock,
  },
}));

import { authenticate } from "../../src/modules/auth/auth.middleware.js";

const app = express();

app.get("/protected", authenticate, (req, res) => {
  const authenticatedRequest = req as typeof req & {
    user?: {
      id: string;
      role: string;
    };
  };

  res.status(200).json({
    user: authenticatedRequest.user,
  });
});

app.use(errorMiddleware);

describe("authenticate middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects requests without an authorization header", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication required",
    });

    expect(verifyMock).not.toHaveBeenCalled();
  });

  it("rejects requests without the Bearer scheme", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Basic some-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication required",
    });
  });

  it("rejects invalid tokens", async () => {
    verifyMock.mockImplementation(() => {
      throw new Error("Invalid token");
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired token",
    });
  });

  it("rejects expired tokens", async () => {
    const expiredError = new Error("jwt expired");
    expiredError.name = "TokenExpiredError";

    verifyMock.mockImplementation(() => {
      throw expiredError;
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer expired-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired token",
    });
  });

  it("rejects tokens with an invalid payload", async () => {
    verifyMock.mockReturnValue({
      invalid: "payload",
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer malformed-payload-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired token",
    });
  });

  it("allows valid tokens and attaches the authenticated user", async () => {
    verifyMock.mockReturnValue({
      sub: "user-123",
      role: "CUSTOMER",
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      user: {
        id: "user-123",
        role: "CUSTOMER",
      },
    });

    expect(verifyMock).toHaveBeenCalledWith(
      "valid-token",
      expect.any(String)
    );
  });
});
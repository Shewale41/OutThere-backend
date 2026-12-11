
import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { authorize } from "../../src/modules/auth/auth.middleware.js";
import { errorMiddleware } from "../../src/shared/errors/error.middleware.js";

describe("Authorization middleware", () => {
  const app = express();

  app.get(
    "/admin",
    (req, _res, next) => {
      // Simulate an authenticated user.
      req.user = {
        id: "user-123",
        role: "CUSTOMER",
      };
      next();
    },
    authorize("ADMIN"),
    (_req, res) => {
      res.status(200).json({ message: "Admin access granted" });
    }
  );

  app.get(
    "/multiple-roles",
    (req, _res, next) => {
      req.user = {
        id: "user-123",
        role: "CUSTOMER",
      };
      next();
    },
    authorize("ADMIN", "CUSTOMER"),
    (_req, res) => {
      res.status(200).json({ message: "Access granted" });
    }
  );

  app.get(
    "/missing-user",
    authorize("ADMIN"),
    (_req, res) => {
      res.status(200).json({ message: "Access granted" });
    }
  );

  app.use(errorMiddleware);

  it("should return 401 when no authenticated user exists", async () => {
    const response = await request(app).get("/missing-user");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Authentication required");
  });

  it("should return 403 when a CUSTOMER accesses an ADMIN route", async () => {
    const response = await request(app).get("/admin");

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Forbidden");
  });

  it("should allow an ADMIN to access an ADMIN route", async () => {
    // This route simulates an ADMIN for this test.
    const adminApp = express();

    adminApp.get(
      "/admin",
      (req, _res, next) => {
        req.user = {
          id: "admin-123",
          role: "ADMIN",
        };
        next();
      },
      authorize("ADMIN"),
      (_req, res) => {
        res.status(200).json({ message: "Admin access granted" });
      }
    );

    adminApp.use(errorMiddleware);

    const response = await request(adminApp).get("/admin");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Admin access granted");
  });

  it("should allow a CUSTOMER when CUSTOMER is an allowed role", async () => {
    const response = await request(app).get("/multiple-roles");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Access granted");
  });
});

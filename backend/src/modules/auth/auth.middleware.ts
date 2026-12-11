import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/app-error.js";

type JwtPayload = {
  sub: string;
  role: "CUSTOMER" | "ADMIN";
};

function isValidJwtPayload(payload: unknown): payload is JwtPayload {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }

  if (!("sub" in payload) || !("role" in payload)) {
    return false;
  }

  return (
    typeof payload.sub === "string" &&
    payload.sub.length > 0 &&
    (payload.role === "CUSTOMER" || payload.role === "ADMIN")
  );
}

export const authenticate: RequestHandler = (req, res, next) => {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader?.startsWith("Bearer ")) {
    return next(
      new AppError("Authentication required", 401)
    );
  }

  const token = authorizationHeader.slice(7).trim();

  if (!token) {
    return next(
      new AppError("Authentication required", 401)
    );
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (!isValidJwtPayload(decoded)) {
      return next(
        new AppError("Invalid or expired token", 401)
      );
    }

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();
  } catch {
    next(
      new AppError("Invalid or expired token", 401)
    );
  }
};

export const authorize = (
  ...allowedRoles: Express.User["role"][]
): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError("Authentication required", 401)
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("Forbidden", 403)
      );
    }

    next();
  };
};
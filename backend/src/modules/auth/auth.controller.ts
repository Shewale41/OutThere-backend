import type { Request, Response, NextFunction } from "express";
import { registerUser } from "./auth.service.js";
import type { RegisterInput } from "./auth.schema.js";
import { loginUser } from "./auth.service.js";
import type { LoginInput } from "./auth.schema.js";

export async function register(
  req: Request<{}, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await registerUser(req.body);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request<{}, unknown, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await loginUser(req.body);

    res.status(200).json({
      message: "Login successful",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
}
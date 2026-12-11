import type { Request, Response, NextFunction } from "express";
import { registerUser } from "./auth.service.js";
import type { RegisterInput } from "./auth.schema.js";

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
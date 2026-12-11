import bcrypt from "bcryptjs";
import { AppError } from "../../shared/errors/app-error.js";
import {
  createUser,
  type SafeUser,
} from "./auth.repository.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { findUserByEmail } from "./auth.repository.js";
import type { LoginInput } from "./auth.schema.js";


type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

const SALT_ROUNDS = 12;

export async function registerUser(
  input: RegisterInput
): Promise<SafeUser> {
  const passwordHash = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  try {
    return await createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505" &&
      "constraint" in error &&
      error.constraint === "idx_users_email_lower_unique"
    ) {
      throw new AppError(
        "Email is already registered",
        409
      );
    }

    throw error;
  }
}

export async function loginUser(
  input: LoginInput
): Promise<LoginResult> {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export type LoginResult = {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
};


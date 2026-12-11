
import bcrypt from "bcryptjs";

import { AppError } from "../../shared/errors/app-error.js";

import {
  createUser,
  type SafeUser,
} from "./auth.repository.js";

import type { registerSchema } from "./auth.schema.js";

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

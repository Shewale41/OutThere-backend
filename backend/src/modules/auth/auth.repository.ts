
import { pool } from "../../config/database.js";

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: Date;
  updated_at: Date;
}

export async function createUser(
  input: CreateUserInput
): Promise<SafeUser> {
  const query = `
    INSERT INTO users (
      name,
      email,
      password_hash
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      name,
      email,
      role,
      created_at,
      updated_at
  `;

  const result = await pool.query<SafeUser>(query, [
    input.name,
    input.email,
    input.passwordHash,
  ]);

  return result.rows[0]!;
}

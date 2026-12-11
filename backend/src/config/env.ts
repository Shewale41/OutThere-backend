
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  DATABASE_URL: z.string().url(),

  CORS_ORIGIN: z.string().url().default("http://localhost:5173"),

  JWT_SECRET: z.string().min(32),
});

export const env = envSchema.parse(process.env);

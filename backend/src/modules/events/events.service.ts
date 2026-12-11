import type { CreateEventInput } from "./events.schema.js";
import { createEvent as createEventRepository } from "./events.repository.js";

export async function createEvent(input: CreateEventInput) {
  return createEventRepository(input);
}
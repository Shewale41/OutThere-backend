
// import type { CreateEventInput } from "./events.schema.js";
import {
  createEvent as createEventRepository,
  findUpcomingEvents as findUpcomingEventsRepository,
  searchEvents as searchEventsRepository,
} from "./events.repository.js";
import type {
  CreateEventInput,
  SearchEventsInput,
} from "./events.schema.js";
import { AppError } from "../../shared/errors/app-error.js";

export async function createEvent(input: CreateEventInput) {
  try {
    return await createEventRepository(input);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Event code already exists", 409);
    }

    throw error;
  }
}

export async function getUpcomingEvents() {
  return findUpcomingEventsRepository();
}

export async function searchEvents(filters: SearchEventsInput) {
  return searchEventsRepository(filters);
}


// import type { CreateEventInput } from "./events.schema.js";
import {
  createEvent as createEventRepository,
  findUpcomingEvents as findUpcomingEventsRepository,
  searchEvents as searchEventsRepository,
  updateEvent as updateEventRepository,
  addEventSeats as addEventSeatsRepository,
  deleteEvent as deleteEventRepository,
} from "./events.repository.js";

import type {
  CreateEventInput,
  SearchEventsInput,
  UpdateEventInput,
  AddSeatsInput,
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

export async function updateEvent(
  id: string,
  input: UpdateEventInput
) {
  try {
    const event = await updateEventRepository(id, input);

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    return event;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Event code already exists", 409);
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23514"
    ) {
      throw new AppError(
        "Total seats cannot be less than the number of tickets already booked",
        409
      );
    }

    throw error;
  }
}

export async function addEventSeats(
  id: string,
  input: AddSeatsInput
) {
  const event = await addEventSeatsRepository(id, input.seats);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
}

export async function deleteEvent(id: string): Promise<void> {
  const deleted = await deleteEventRepository(id);

  if (!deleted) {
    throw new AppError("Event not found", 404);
  }
}

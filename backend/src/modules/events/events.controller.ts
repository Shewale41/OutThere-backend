
import type { RequestHandler } from "express";
import type { AddSeatsInput, CreateEventInput, UpdateEventInput } from "./events.schema.js";
// import { createEvent as createEventService } from "./events.service.js";
import type { SearchEventsInput } from "./events.schema.js";

import {
  createEvent as createEventService,
  getUpcomingEvents as getUpcomingEventsService,
  searchEvents as searchEventsService,
  updateEvent as updateEventService,
  addEventSeats as addEventSeatsService,
  deleteEvent as deleteEventService,
} from "./events.service.js";

export const createEvent: RequestHandler<
  {},
  unknown,
  CreateEventInput
> = async (req, res, next) => {
  try {
    const event = await createEventService(req.body);

    res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    next(error);
  }
};

export const getUpcomingEvents: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const events = await getUpcomingEventsService();
    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
};

export const searchEvents: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const filters = res.locals.validatedQuery as SearchEventsInput;

    const events = await searchEventsService(filters);

    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
};

export const updateEvent: RequestHandler<
  { id: string },
  unknown,
  UpdateEventInput
> = async (req, res, next) => {
  try {
    const event = await updateEventService(req.params.id, req.body);

    res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    next(error);
  }
};

export const addEventSeats: RequestHandler<
  { id: string },
  unknown,
  AddSeatsInput
> = async (req, res, next) => {
  try {
    const event = await addEventSeatsService(req.params.id, req.body);

    res.status(200).json({
      message: "Event seats added successfully",
      event,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent: RequestHandler<{ id: string }> = async (
  req,
  res,
  next
) => {
  try {
    await deleteEventService(req.params.id);

    res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

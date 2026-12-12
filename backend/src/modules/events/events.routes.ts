
import { Router } from "express";
import { authenticate, authorize } from "../auth/auth.middleware.js";
import { validate } from "../../shared/middleware/validate.middleware.js";
import { addSeatsSchema, createEventSchema, updateEventSchema } from "./events.schema.js";
// import { createEvent } from "./events.controller.js";
import {
  createEvent,
  getUpcomingEvents,
  addEventSeats,
} from "./events.controller.js";
import { validateQuery } from "../../shared/middleware/validate-query.middleware.js";
import { searchEventsSchema } from "./events.schema.js";
import { searchEvents } from "./events.controller.js";
import { updateEvent } from "./events.controller.js";
import { deleteEvent } from "./events.service.js";

const router = Router();

router.get("/", getUpcomingEvents);

router.get(
  "/search",
  validateQuery(searchEventsSchema),
  searchEvents
);

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createEventSchema),
  createEvent
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(updateEventSchema),
  updateEvent
);

router.post(
  "/:id/add-seats",
  authenticate,
  authorize("ADMIN"),
  validate(addSeatsSchema),
  addEventSeats
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  deleteEvent
);

export default router;

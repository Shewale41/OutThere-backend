
import { Router } from "express";
import { authenticate, authorize } from "../auth/auth.middleware.js";
import { validate } from "../../shared/middleware/validate.middleware.js";
import { createEventSchema } from "./events.schema.js";
// import { createEvent } from "./events.controller.js";
import {
  createEvent,
  getUpcomingEvents,
} from "./events.controller.js";

const router = Router();

router.get("/", authenticate, getUpcomingEvents);

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createEventSchema),
  createEvent
);

export default router;

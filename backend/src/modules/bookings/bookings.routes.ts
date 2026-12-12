import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { validate } from "../../shared/middleware/validate.middleware.js";
import { createBookingSchema } from "./bookings.schema.js";
import { createBooking } from "./bookings.controller.js";

const router = Router();

router.post(
  "/:id/book",
  authenticate,
  validate(createBookingSchema),
  createBooking,
);

export default router;
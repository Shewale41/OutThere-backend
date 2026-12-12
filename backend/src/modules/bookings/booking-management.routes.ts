import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import {
  getUserBookings,
  cancelBooking,
} from "./booking-management.controller.js";

const router = Router();

router.get("/me", authenticate, getUserBookings);

router.post("/:id/cancel", authenticate, cancelBooking);

export default router;
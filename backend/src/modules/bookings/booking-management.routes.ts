import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { getUserBookings } from "./booking-management.controller.js";

const router = Router();

router.get("/me", authenticate, getUserBookings);

export default router;
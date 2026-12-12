import type { RequestHandler } from "express";
import { getUserBookings as getUserBookingsService } from "./bookings.service.js";

export const getUserBookings: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const bookings = await getUserBookingsService(userId);

    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};
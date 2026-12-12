import type { RequestHandler } from "express";
import {
  getUserBookings as getUserBookingsService,
  cancelBooking as cancelBookingService,
} from "./bookings.service.js";

export const getUserBookings: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const bookings = await getUserBookingsService(userId);

    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.user!.id;
    const bookingId = req.params.id;

    const booking = await cancelBookingService(userId, bookingId);

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    next(error);
  }
};
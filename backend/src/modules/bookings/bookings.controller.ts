import type { RequestHandler } from "express";
import type { CreateBookingInput } from "./bookings.schema.js";
import { createBooking as createBookingService } from "./bookings.service.js";

export const createBooking: RequestHandler<
  { id: string },
  unknown,
  CreateBookingInput
> = async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const eventId = req.params.id;
    const { tickets } = req.body;

    const booking = await createBookingService(
      userId,
      eventId,
      tickets,
    );

    res.status(201).json({
      message: "Booking successful",
      booking,
    });
  } catch (error) {
    next(error);
  }
};
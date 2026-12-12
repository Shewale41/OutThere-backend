import {
  createBooking as createBookingRepository,
  getUserBookings as getUserBookingsRepository,
} from "./bookings.repository.js";

import type { Booking } from "./bookings.repository.js";

export async function createBooking(
  userId: string,
  eventId: string,
  tickets: number,
): Promise<Booking> {
  return createBookingRepository(userId, eventId, tickets);
}

export async function getUserBookings(userId: string) {
  return getUserBookingsRepository(userId);
}
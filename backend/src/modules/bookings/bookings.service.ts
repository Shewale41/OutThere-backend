import {
  createBooking as createBookingRepository,
  getUserBookings as getUserBookingsRepository,
  cancelBooking as cancelBookingRepository,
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

export async function cancelBooking(
  userId: string,
  bookingId: string,
): Promise<Booking> {
  return cancelBookingRepository(userId, bookingId);
}
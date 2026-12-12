import { pool } from "../../config/database.js";
import { AppError } from "../../shared/errors/app-error.js";

interface EventForBooking {
  id: string;
  eventDate: Date;
  ticketPrice: string;
  availableSeats: number;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPrice: string;
  totalPrice: string;
  status: "CONFIRMED" | "CANCELLED";
  bookedAt: Date;
}

export async function createBooking(
  userId: string,
  eventId: string,
  tickets: number,
): Promise<Booking> {
  const client = await pool.connect();

  let transactionStarted = false;

  try {
    // 1. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 2. Lock the event row
    const eventResult = await client.query<EventForBooking>(
      `
        SELECT
          id,
          event_date AS "eventDate",
          ticket_price AS "ticketPrice",
          available_seats AS "availableSeats"
        FROM events
        WHERE id = $1
          AND deleted_at IS NULL
        FOR UPDATE
      `,
      [eventId],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    // 3. Check whether the event has already started
    if (new Date(event.eventDate).getTime() <= Date.now()) {
      throw new AppError("Cannot book tickets for past events", 409);
    }

    // 4. Check available inventory
    if (event.availableSeats < tickets) {
      throw new AppError("Not enough seats available", 409);
    }

    // 5. Decrease available seats
    const updateResult = await client.query(
      `
        UPDATE events
        SET
          available_seats = available_seats - $1,
          updated_at = NOW()
        WHERE id = $2
          AND available_seats >= $1
      `,
      [tickets, eventId],
    );

    if (updateResult.rowCount !== 1) {
      throw new AppError("Not enough seats available", 409);
    }

    // 6. Create booking using the event's current ticket price
    const bookingResult = await client.query<Booking>(
      `
        INSERT INTO bookings (
          user_id,
          event_id,
          tickets,
          unit_price,
          total_price,
          status
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
        $3::INTEGER * $4::NUMERIC,
          'CONFIRMED'
        )
        RETURNING
          id,
          user_id AS "userId",
          event_id AS "eventId",
          tickets,
          unit_price AS "unitPrice",
          total_price AS "totalPrice",
          status,
          booked_at AS "bookedAt"
      `,
      [userId, eventId, tickets, event.ticketPrice],
    );

    const booking = bookingResult.rows[0];

    // 7. Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return booking!;
  } catch (error) {
    // 8. Roll back all changes if something fails
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    // 9. Always release the connection
    client.release();
  }
}

export interface UserBooking extends Booking {
  eventName: string;
  venue: string;
  eventDate: Date;
  imageUrl: string | null;
}

export async function getUserBookings(
  userId: string,
): Promise<UserBooking[]> {
  const result = await pool.query<UserBooking>(
    `SELECT
       b.id,
       b.user_id AS "userId",
       b.event_id AS "eventId",
       e.name AS "eventName",
       e.venue,
       e.event_date AS "eventDate",
       e.image_url AS "imageUrl",
       b.tickets,
       b.unit_price AS "unitPrice",
       b.total_price AS "totalPrice",
       b.status,
       b.booked_at AS "bookedAt"
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.user_id = $1
     ORDER BY b.booked_at DESC`,
    [userId],
  );

  return result.rows;
}

export async function cancelBooking(
  userId: string,
  bookingId: string,
): Promise<Booking> {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // 1. Find the event associated with this booking.
    const initialBookingResult = await client.query<{ eventId: string }>(
      `SELECT event_id AS "eventId"
       FROM bookings
       WHERE id = $1`,
      [bookingId],
    );

    const initialBooking = initialBookingResult.rows[0];

    if (!initialBooking) {
      throw new AppError("Booking not found", 404);
    }

    // 2. Lock the event row.
    const eventResult = await client.query<{
      id: string;
      eventDate: Date;
    }>(
      `SELECT id, event_date AS "eventDate"
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [initialBooking.eventId],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    // 3. Lock the booking row.
    const bookingResult = await client.query<Booking>(
      `SELECT
         id,
         user_id AS "userId",
         event_id AS "eventId",
         tickets,
         unit_price AS "unitPrice",
         total_price AS "totalPrice",
         status,
         booked_at AS "bookedAt"
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    // 4. Verify ownership.
    if (booking.userId !== userId) {
      throw new AppError("Booking not found", 404);
    }

    // 5. Check booking status.
    if (booking.status !== "CONFIRMED") {
      throw new AppError("Booking is already cancelled", 409);
    }

    // 6. Check whether the event has started.
    if (new Date(event.eventDate).getTime() <= Date.now()) {
      throw new AppError(
        "Cannot cancel booking after the event has started",
        409,
      );
    }

    // 7. Mark booking as cancelled.
    const updateBookingResult = await client.query<Booking>(
      `UPDATE bookings
       SET status = 'CANCELLED'
       WHERE id = $1
       RETURNING
         id,
         user_id AS "userId",
         event_id AS "eventId",
         tickets,
         unit_price AS "unitPrice",
         total_price AS "totalPrice",
         status,
         booked_at AS "bookedAt"`,
      [bookingId],
    );

    const cancelledBooking = updateBookingResult.rows[0];

    if (!cancelledBooking) {
      throw new AppError("Unable to cancel booking", 409);
    }

    // 8. Restore available inventory.
    const inventoryResult = await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets, booking.eventId],
    );

    if (inventoryResult.rowCount !== 1) {
      throw new AppError("Unable to restore event inventory", 409);
    }

    // 9. Commit transaction.
    await client.query("COMMIT");
    transactionStarted = false;

    return cancelledBooking;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original transaction error.
      }
    }

    throw error;
  } finally {
    client.release();
  }
}

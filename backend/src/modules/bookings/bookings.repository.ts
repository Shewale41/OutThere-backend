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
          $4 * $3,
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
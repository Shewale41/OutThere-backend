
import { pool } from "../../config/database.js";
import type { CreateEventInput } from "./events.schema.js";

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: Date;
  ticketPrice: string;
  totalSeats: number;
  availableSeats: number;
  createdAt: Date;
  updatedAt: Date;
}

export async function createEvent(
  input: CreateEventInput
): Promise<Event> {
  const query = `
    INSERT INTO events (
      event_code,
      name,
      venue,
      category,
      event_date,
      ticket_price,
      total_seats,
      available_seats
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
    RETURNING
      id,
      event_code AS "eventCode",
      name,
      venue,
      category,
      event_date AS "eventDate",
      ticket_price AS "ticketPrice",
      total_seats AS "totalSeats",
      available_seats AS "availableSeats",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
  `;

  const result = await pool.query<Event>(query, [
    input.eventCode,
    input.name,
    input.venue,
    input.category,
    input.eventDate,
    input.ticketPrice,
    input.totalSeats,
  ]);

  return result.rows[0]!;
}

export async function findUpcomingEvents(): Promise<Event[]> {
  const query = `
    SELECT
      id,
      event_code AS "eventCode",
      name,
      venue,
      category,
      event_date AS "eventDate",
      ticket_price AS "ticketPrice",
      total_seats AS "totalSeats",
      available_seats AS "availableSeats",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM events
    WHERE event_date > NOW()
      AND deleted_at IS NULL
    ORDER BY event_date ASC
  `;

  const result = await pool.query<Event>(query);

  return result.rows;
}
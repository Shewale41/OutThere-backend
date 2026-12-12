
import { pool } from "../../config/database.js";
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from "./events.schema.js";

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
  imageUrl: string | null;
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
      available_seats,
      image_url
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8)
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
      image_url AS "imageUrl",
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
    input.imageUrl ?? null,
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
      image_url AS "imageUrl",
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

export async function searchEvents(
  filters: SearchEventsInput
): Promise<Event[]> {
  const conditions: string[] = [
    "event_date > NOW()",
    "deleted_at IS NULL",
  ];

  const values: unknown[] = [];

  if (filters.name) {
    values.push(`%${filters.name}%`);
    conditions.push(`name ILIKE $${values.length}`);
  }

  if (filters.venue) {
    values.push(`%${filters.venue}%`);
    conditions.push(`venue ILIKE $${values.length}`);
  }

  if (filters.category) {
    values.push(`%${filters.category}%`);
    conditions.push(`category ILIKE $${values.length}`);
  }

  if (filters.dateFrom) {
    values.push(filters.dateFrom);
    conditions.push(`event_date >= $${values.length}`);
  }

  if (filters.dateTo) {
    values.push(filters.dateTo);
    conditions.push(`event_date <= $${values.length}`);
  }

  if (filters.minPrice !== undefined) {
    values.push(filters.minPrice);
    conditions.push(`ticket_price >= $${values.length}`);
  }

  if (filters.maxPrice !== undefined) {
    values.push(filters.maxPrice);
    conditions.push(`ticket_price <= $${values.length}`);
  }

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
      image_url AS "imageUrl",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM events
    WHERE ${conditions.join(" AND ")}
    ORDER BY event_date ASC
  `;

  const result = await pool.query<Event>(query, values);

  return result.rows;
}

export async function updateEvent(
  id: string,
  input: UpdateEventInput
): Promise<Event | null> {
  const query = `
    UPDATE events
    SET
      event_code = $1,
      name = $2,
      venue = $3,
      category = $4,
      event_date = $5,
      ticket_price = $6,
      total_seats = $7,
      available_seats = available_seats + ($7 - total_seats),
      image_url = CASE WHEN $8 THEN $9 ELSE image_url END,
      updated_at = NOW()
    WHERE id = $10
      AND deleted_at IS NULL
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
      image_url AS "imageUrl",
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
    input.imageUrl !== undefined,
    input.imageUrl ?? null,
    id,
  ]);

  return result.rows[0] ?? null;
}

export async function addEventSeats(
  id: string,
  seats: number
): Promise<Event | null> {
  const query = `
    UPDATE events
    SET
      total_seats = total_seats + $1,
      available_seats = available_seats + $1,
      updated_at = NOW()
    WHERE id = $2
      AND deleted_at IS NULL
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
      image_url AS "imageUrl",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
  `;

  const result = await pool.query<Event>(query, [seats, id]);

  return result.rows[0] ?? null;
}

export async function deleteEvent(id: string): Promise<boolean> {
  const query = `
    UPDATE events
    SET
      deleted_at = NOW(),
      updated_at = NOW()
    WHERE id = $1
      AND deleted_at IS NULL
    RETURNING id
  `;

  const result = await pool.query(query, [id]);

  return result.rowCount !== null && result.rowCount > 0;
}

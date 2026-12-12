import { randomUUID } from "node:crypto";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { pool } from "../../src/config/database.js";
import {
  createBooking,
  cancelBooking,
} from "../../src/modules/bookings/bookings.repository.js";
import { AppError } from "../../src/shared/errors/app-error.js";

const runConcurrencyTests =
  process.env.RUN_DB_CONCURRENCY_TESTS === "true";

describe.skipIf(!runConcurrencyTests)(
  "PostgreSQL booking concurrency",
  () => {
    let userId: string;
    let eventId: string;

    beforeEach(async () => {
      userId = randomUUID();
      eventId = randomUUID();

      await pool.query(
        `INSERT INTO users
          (id, name, email, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          userId,
          "Concurrency Test User",
          `concurrency-${userId}@test.com`,
          "test-password-hash",
          "CUSTOMER",
        ]
      );

      await pool.query(
        `INSERT INTO events
          (id, event_code, name, venue, category,
           event_date, ticket_price, total_seats, available_seats)
         VALUES ($1, $2, $3, $4, $5,
                 NOW() + INTERVAL '7 days', $6, $7, $8)`,
        [
          eventId,
          `CON-${userId.slice(0, 20)}`,
          "Concurrency Test Event",
          "Test Venue",
          "Technology",
          500,
          10,
          10,
        ]
      );
    },30_000);

    afterEach(async () => {
      await pool.query(
        "DELETE FROM bookings WHERE event_id = $1",
        [eventId]
      );

      await pool.query(
        "DELETE FROM events WHERE id = $1",
        [eventId]
      );

      await pool.query(
        "DELETE FROM users WHERE id = $1",
        [userId]
      );
    }, 30_000);

    it("should prevent overselling under 50 concurrent booking requests", async () => {
      const requests = Array.from(
        { length: 50 },
        () => createBooking(userId, eventId, 1)
      );

      const results = await Promise.allSettled(requests);

      const successful = results.filter(
        (result) => result.status === "fulfilled"
      );

      const rejected = results.filter(
        (result) => result.status === "rejected"
      );

      expect(successful).toHaveLength(10);
      expect(rejected).toHaveLength(40);

      for (const result of rejected) {
        if (result.status === "rejected") {
          expect(result.reason).toBeInstanceOf(AppError);
          expect(result.reason.statusCode).toBe(409);
        }
      }

      const inventoryResult = await pool.query(
        "SELECT available_seats FROM events WHERE id = $1",
        [eventId]
      );

      const bookingResult = await pool.query(
        `SELECT COUNT(*) AS count, COALESCE(SUM(tickets), 0) AS tickets
         FROM bookings
         WHERE event_id = $1 AND status = 'CONFIRMED'`,
        [eventId]
      );

      expect(Number(inventoryResult.rows[0].available_seats)).toBe(0);
      expect(Number(bookingResult.rows[0].count)).toBe(10);
      expect(Number(bookingResult.rows[0].tickets)).toBe(10);
    },60_000);

    it("should restore inventory only once during concurrent cancellation", async () => {
      const booking = await createBooking(userId, eventId, 1);

      const results = await Promise.allSettled([
        cancelBooking(userId, booking.id),
        cancelBooking(userId, booking.id),
      ]);

      const successful = results.filter(
        (result) => result.status === "fulfilled"
      );

      const rejected = results.filter(
        (result) => result.status === "rejected"
      );

      expect(successful).toHaveLength(1);
      expect(rejected).toHaveLength(1);

      const inventoryResult = await pool.query(
        "SELECT available_seats FROM events WHERE id = $1",
        [eventId]
      );

      const bookingResult = await pool.query(
        "SELECT status FROM bookings WHERE id = $1",
        [booking.id]
      );

      expect(Number(inventoryResult.rows[0].available_seats)).toBe(10);
      expect(bookingResult.rows[0].status).toBe("CANCELLED");
    },60_000);
  }
);
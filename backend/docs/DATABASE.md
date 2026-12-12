# Database Design

## 1. Overview

The application uses PostgreSQL as its relational database, hosted on Neon.

Database access is implemented using the `pg` package and parameterized SQL queries.

The database contains three primary tables:

- `users`
- `events`
- `bookings`

UUIDs are used as primary keys.

## 2. Entity Relationships

```text
users
  |
  | 1
  |
  | N
bookings
  |
  | N
  |
  | 1
events
```

A user can create multiple bookings.

An event can have multiple bookings.

Each booking belongs to one user and one event.

## 3. Tables

### Users

Stores registered application users.

| Column | Description |
|---|---|
| id | UUID primary key |
| name | User's name |
| email | User's email address |
| password_hash | Hashed password |
| role | CUSTOMER or ADMIN |
| created_at | Record creation timestamp |
| updated_at | Last update timestamp |

The email address is protected by a case-insensitive unique index to prevent registrations with different casing of the same email.

Passwords are stored as bcrypt hashes, never as plain text.

### Events

Stores event information and ticket inventory.

| Column | Description |
|---|---|
| id | UUID primary key |
| event_code | Unique event identifier |
| name | Event name |
| venue | Event venue |
| category | Event category |
| event_date | Event date and time |
| ticket_price | Price per ticket |
| total_seats | Total ticket capacity |
| available_seats | Remaining ticket inventory |
| image_url | Optional event image URL |
| created_at | Record creation timestamp |
| updated_at | Last update timestamp |
| deleted_at | Soft deletion timestamp |

The `available_seats` value represents the remaining inventory available for booking.

Soft deletion is used so that an event can be marked as deleted without immediately removing its database record.

### Bookings

Stores ticket booking information.

| Column | Description |
|---|---|
| id | UUID primary key |
| user_id | Reference to the user |
| event_id | Reference to the event |
| tickets | Number of tickets booked |
| unit_price | Ticket price at booking time |
| total_price | Total booking amount |
| status | CONFIRMED or CANCELLED |
| booked_at | Booking timestamp |

The booking stores the ticket price at the time of purchase. This ensures that historical booking amounts remain unchanged if an event's ticket price is updated later.

## 4. Relationships and Constraints

- `users.id` is the primary key for users.
- `events.id` is the primary key for events.
- `bookings.id` is the primary key for bookings.
- `bookings.user_id` references `users.id`.
- `bookings.event_id` references `events.id`.
- Foreign keys use `ON DELETE RESTRICT`.
- Ticket quantity must be at least one.
- Ticket prices and booking totals cannot be negative.
- Booking total must equal the unit price multiplied by the ticket quantity.

The database also uses enum types for user roles and booking statuses.

## 5. Indexes

The following indexes support common queries:

| Index | Purpose |
|---|---|
| `idx_events_upcoming` | Supports upcoming-event queries while excluding soft-deleted events. |
| `idx_bookings_user_history` | Supports retrieving a user's booking history ordered by booking time. |
| `idx_bookings_event` | Supports queries filtering bookings by event. |
| `idx_users_email_lower_unique` | Enforces case-insensitive email uniqueness. |

Indexes were added based on query patterns rather than indexing every column.

## 6. Important Database Decisions

### Numeric Ticket Prices

`NUMERIC(12,2)` is used for ticket prices and booking totals to avoid floating-point precision issues when storing monetary values.

### Booking Price Snapshot

The booking stores both `unit_price` and `total_price`.

This preserves the original purchase amount even if the event's ticket price changes later.

### Soft Deletion

Events use a `deleted_at` timestamp instead of immediate deletion.

This helps preserve historical references from existing bookings.

### Inventory Management

The event record stores both `total_seats` and `available_seats`.

Adding seats increases both values. Updating total capacity adjusts available inventory by the same difference, preserving the number of already-booked seats.

## 7. Database Access

The application uses the PostgreSQL connection pool provided by `pg`.

Queries use parameterized values, for example:

```typescript
const result = await pool.query(
  "SELECT * FROM users WHERE email = $1",
  [email]
);
```

Booking and cancellation operations use database transactions to keep inventory and booking records consistent.

See [Concurrency](CONCURRENCY.md) for the transaction and locking strategy.
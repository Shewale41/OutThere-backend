# API Reference

## 1. Overview

The backend exposes REST API endpoints through Express.

All API endpoints use the `/api` prefix.

Authentication is handled using JWT bearer tokens.

Protected endpoints require the following request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

## 2. Health and Readiness

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/health` | Checks whether the application is running. | Public |
| GET | `/api/ready` | Checks application readiness and database connectivity. | Public |

## 3. Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Registers a new user. | Public |
| POST | `/api/auth/login` | Authenticates a user and returns a JWT. | Public |

### Registration

Example request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

The registration process validates input, normalizes the email address and hashes the password before storing the user.

### Login

Example request:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Successful authentication returns a JWT that can be used to access protected endpoints.

## 4. Events

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/events` | Retrieves events and supports search/filtering. | Public |
| GET | `/api/events/:id` | Retrieves an event by ID. | Public |
| POST | `/api/events` | Creates an event. | ADMIN |
| PUT | `/api/events/:id` | Updates an event. | ADMIN |
| DELETE | `/api/events/:id` | Soft-deletes an event. | ADMIN |

### Event Search and Filtering

The event listing endpoint supports filtering by:

- Event name
- Venue
- Category
- Date range
- Minimum ticket price
- Maximum ticket price

### Event Management

Administrative users can create, update and delete events.

The application also supports adding seats to an existing event. Refer to the implemented route definition for the exact add-seats endpoint.

## 5. Bookings

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/events/:id/book` | Books tickets for an event. | Authenticated |
| GET | `/api/bookings/me` | Retrieves the authenticated user's bookings. | Authenticated |
| POST | `/api/bookings/:id/cancel` | Cancels a booking. | Authenticated |

### Create Booking

Example request:

```json
{
  "tickets": 2
}
```

The authenticated user's identity is obtained from the JWT.

The server validates the event, checks ticket availability and creates the booking within a database transaction.

### Booking History

The booking history endpoint returns the authenticated user's bookings, with the newest bookings first.

Users cannot retrieve another user's booking history through this endpoint.

### Cancel Booking

A user can cancel their own confirmed booking before the event starts.

On successful cancellation, the booking status changes and the corresponding ticket inventory is restored.

## 6. Validation and Error Handling

The application uses Zod to validate incoming request data.

Common error scenarios include:

| HTTP Status | Meaning |
|---|---|
| 400 | Invalid request data |
| 401 | Missing or invalid authentication |
| 403 | Authenticated user lacks permission |
| 404 | Requested resource not found |
| 409 | Conflict, such as duplicate registration or unavailable inventory |
| 500 | Unexpected server error |

Exact response bodies should be taken from the corresponding controllers and shared error middleware.

## 7. Authentication Rules

- Public endpoints do not require a JWT.
- Protected endpoints require a valid bearer token.
- Administrative event operations require the `ADMIN` role.
- Booking ownership is determined from the authenticated user.
- A user cannot cancel another user's booking.
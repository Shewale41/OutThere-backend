# Backend Architecture

## 1. Overview

The backend of the Event Ticket Booking System is built using Node.js, Express, TypeScript and PostgreSQL.

It follows a modular structure that separates HTTP handling, business logic and database operations. This makes the application easier to maintain, test and extend.

The application uses raw SQL queries through the `pg` package to interact with PostgreSQL.

## 2. Architecture

The application follows a layered architecture:

```text
Client
  |
  v
Express Routes
  |
  v
Middleware
  |
  v
Controllers
  |
  v
Services
  |
  v
Repositories
  |
  v
PostgreSQL
```

### Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and connect them to controllers and middleware. |
| Middleware | Handle authentication, authorization and request-level processing. |
| Controllers | Handle HTTP requests, extract input and return responses. |
| Services | Implement business rules and coordinate application operations. |
| Repositories | Execute parameterized SQL queries and database transactions. |
| Database | Persist users, events and bookings. |

## 3. Project Structure

```text
src/
├── config/
│   ├── database.ts
│   └── env.ts
│
├── modules/
│   ├── auth/
│   ├── events/
│   └── bookings/
│
├── shared/
│   ├── errors/
│   └── middleware/
│
├── types/
├── app.ts
└── server.ts
```

### Main Modules

**Authentication**
- User registration and login.
- Password hashing using bcrypt.
- JWT generation and verification.
- Authentication and role-based authorization.

**Events**
- Event creation, retrieval, updating and deletion.
- Event search and filtering.
- Adding seats to existing events.
- Admin-only event management operations.

**Bookings**
- Ticket booking and inventory validation.
- Retrieving the authenticated user's booking history.
- Booking cancellation.
- Transaction-based inventory updates.

## 4. Authentication and Authorization

The application uses JSON Web Tokens for authentication.

After successful login, the server generates a JWT containing the user's identity and role.

Protected routes use authentication middleware to verify the token and identify the current user.

Role-based authorization restricts administrative operations to users with the `ADMIN` role.

The booking process uses the authenticated user's ID rather than trusting a user ID supplied in the request body.

## 5. Validation and Error Handling

Zod is used to validate incoming request data.

Validation is performed before business logic executes. Invalid input is rejected with an appropriate client error.

The application also uses shared error-handling middleware to handle application errors consistently.

Database queries use parameterized SQL rather than directly interpolating user input.

## 6. Important Engineering Decisions

| Decision | Reason |
|---|---|
| TypeScript | Catch type-related issues and improve maintainability. |
| Layered architecture | Separate HTTP handling, business logic and database access. |
| Raw SQL with `pg` | Maintain direct control over queries and transactions. |
| Zod validation | Validate incoming data at API boundaries. |
| JWT authentication | Protect user-specific and administrative operations. |
| PostgreSQL transactions | Keep related database operations consistent. |
| Row-level locking | Prevent concurrent booking requests from overselling inventory. |

## 7. Application Entry Points

- `app.ts` configures Express, middleware, routes and error handling.
- `server.ts` starts the HTTP server and handles graceful shutdown.
- `config/database.ts` configures the PostgreSQL connection pool.
- `config/env.ts` validates environment configuration.
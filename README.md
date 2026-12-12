# Event Ticket Booking System — Backend

A REST API for an event ticket booking platform built with Node.js, TypeScript, Express and PostgreSQL.

The backend handles user authentication, event management, ticket reservations, booking history and cancellations. It also manages concurrent booking requests using PostgreSQL transactions and row-level locking to prevent users from reserving more tickets than are available.

## Project Links

| Resource | Link |
|---|---|
| Live Application | [Frontend Deployment](https://out-there-bhtk.vercel.app) |
| Frontend Repository | [Frontend GitHub Repository](https://github.com/Shewale41/OutThere) |
| Backend Repository | [Backend GitHub Repository](https://github.com/Shewale41/OutThere-backend) |


## Screenshots

Add screenshots of the deployed application and relevant backend functionality here.

### Event Discovery
<!-- Add event discovery screenshot here -->
<img width="1896" height="980" alt="image" src="https://github.com/user-attachments/assets/f14befc2-38af-4d68-8099-5d3f54622dda" />

<img width="1887" height="985" alt="image" src="https://github.com/user-attachments/assets/d63b22aa-a554-4052-bf00-0b3777351298" />


### Event Details and Booking
<!-- Add event booking screenshot here -->

<img width="1901" height="982" alt="image" src="https://github.com/user-attachments/assets/99338b64-4d12-4875-bb98-47500e2f8a3a" />


### Booking History
<!-- Add booking history screenshot here -->

<img width="1898" height="975" alt="image" src="https://github.com/user-attachments/assets/52028534-fe7f-4a7d-b2b6-99066e89d018" />



### Admin Event Management
<!-- Add admin dashboard screenshot here -->

<img width="1896" height="977" alt="image" src="https://github.com/user-attachments/assets/dd1f6d44-b590-48d3-8b53-6eefdf11ddab" />


<img width="1886" height="992" alt="image" src="https://github.com/user-attachments/assets/516c0afd-d102-472b-8413-771b882377af" />


---

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Static typing |
| Express.js | REST API framework |
| PostgreSQL | Relational database |
| Neon | Managed PostgreSQL hosting |
| node-postgres (`pg`) | Database connectivity and SQL queries |
| Zod | Request and environment validation |
| JSON Web Tokens | Authentication |
| bcryptjs | Password hashing |
| Vitest | Unit and integration testing |
| Supertest | HTTP API testing |
| node-pg-migrate | Database migration tooling |
| Render | Backend deployment |

The application uses raw SQL queries through `pg` rather than an ORM. This keeps database operations explicit and makes transaction boundaries, locking and query behaviour easier to understand.

---

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for customers and administrators.
- Input validation and duplicate-email handling.

### Event Management
- Create, update and delete events.
- List upcoming events.
- Search and filter events by name, venue, category, date and price.
- Add additional seats to existing events.
- Optional event image URLs.

### Ticket Booking
- Quantity-based ticket reservations.
- Inventory validation.
- Booking price snapshot at the time of reservation.
- Prevention of bookings for past events.
- Booking history for authenticated users.

### Booking Cancellation
- Only the booking owner can cancel a booking.
- Cancellation is allowed only before the event starts.
- Cancelled bookings cannot be cancelled again.
- Cancelled tickets are returned to the available inventory.

### Concurrency Handling
- PostgreSQL transactions for booking operations.
- Row-level locking using `SELECT ... FOR UPDATE`.
- Inventory checks performed within the transaction.
- Atomic inventory updates to prevent overselling.

---

## Project Structure

```text
backend/
├── migrations/
│
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── events/
│   │   └── bookings/
│   │
│   ├── shared/
│   │   ├── errors/
│   │   └── middleware/
│   │
│   ├── types/
│   │
│   ├── app.ts
│   └── server.ts
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

### How the Modules Fit Together

The backend follows a modular structure, separating HTTP handling, business logic and database operations.

**1. Configuration**

- `config/env.ts` validates environment variables using Zod.
- `config/database.ts` configures the PostgreSQL connection pool.

**2. Authentication Module**

Responsible for registration, login, password hashing and token generation.

It also provides authentication and role-based authorization middleware used by protected routes.

**3. Events Module**

Handles event creation, updates, deletion, listing, searching and inventory management.

Administrators can manage events, while authenticated users can discover upcoming events.

**4. Bookings Module**

Handles ticket reservations, booking history and cancellation.

The repository layer manages the database transactions and inventory changes. The service layer handles business operations, while controllers handle HTTP requests and responses.

**5. Shared Components**

Contains reusable error handling, validation middleware and application-wide utilities.

**6. Application Entry Points**

- `app.ts` configures Express middleware and API routes.
- `server.ts` starts the HTTP server and handles graceful shutdown.

---

## API Overview

All API endpoints are prefixed with `/api`.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Application health check |
| GET | `/api/ready` | Database readiness check |

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/events/:id/book` | Authenticated |
| GET | `/api/bookings/me` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Authenticated |

Protected endpoints require a valid JWT access token in the Authorization header:

```http
Authorization: Bearer <token>
```

---

## Local Setup

### Prerequisites

- Node.js 24+
- npm
- PostgreSQL database
- Git

### 1. Clone the repository

```bash
git clone ADD_BACKEND_REPO_URL
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend root directory.

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret_at_least_32_characters
CORS_ORIGIN=http://localhost:5173
```

Environment variable descriptions:

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Local development server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `CORS_ORIGIN` | Frontend origin permitted by CORS |

For local development, `CORS_ORIGIN` should match the frontend's local development origin.

For production, configure it to match the deployed frontend domain.

Do not commit `.env` or expose database credentials and JWT secrets.

### 4. Database Setup

Configure your PostgreSQL database and apply the SQL schema and indexes from the migration files in `migrations/`.

The application uses PostgreSQL and expects the required tables, constraints and indexes to exist before API operations are performed.

### 5. Start the development server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

### 6. Build and run in production mode

Build:

```bash
npm run build
```

Start:

```bash
npm start
```

### 7. Run tests

Run the automated test suite:

```bash
npm test
```

---

## Testing

The backend was developed using Test-Driven Development (TDD), following the Red-Green-Refactor cycle.

### Testing Approach

**Unit Tests**

Test individual components and business logic, including:

- Request schema validation.
- Authentication and authorization.
- Service-layer behaviour.
- Repository behaviour.
- Error handling.
- Booking and cancellation rules.

**Integration Tests**

Use Vitest and Supertest to test HTTP endpoints, middleware and interactions between application components.

**Database Concurrency Tests**

Real PostgreSQL integration tests verify that concurrent booking and cancellation requests preserve inventory consistency.

These tests use an actual PostgreSQL database rather than relying only on mocked repository behaviour.

### Test Results

Latest recorded backend test run:

| Test Category | Result |
|---|---|
| Total automated tests | 171 passed |
| Test files | 33 passed |
| PostgreSQL concurrency tests | 2 passed |
| Booking concurrency scenario | 50 simultaneous requests against 10 available tickets |
| Cancellation concurrency scenario | 2 simultaneous cancellation requests for one booking |

The booking concurrency test verified that only 10 reservations succeeded when 50 requests competed for 10 available tickets.

The cancellation concurrency test verified that only one of two simultaneous cancellation attempts succeeded and that inventory was restored exactly once.

**Note:** These results represent the recorded test run. Run the test suite again before submission and update this section if the results change.

---

## Engineering Decisions

Some important implementation decisions include:

| Decision | Reason |
|---|---|
| PostgreSQL | Relational data model and transactional consistency |
| Raw SQL with `pg` | Explicit control over queries and transactions |
| UUID primary keys | Stable identifiers for application entities |
| JWT authentication | Stateless authentication for protected endpoints |
| bcrypt password hashing | Secure password storage |
| Booking price snapshot | Preserve the ticket price at the time of booking |
| Soft deletion for events | Preserve historical booking references |
| `SELECT FOR UPDATE` | Serialize competing inventory updates |
| Parameterized SQL | Prevent SQL injection |
| Database indexes | Support frequently used lookup and filtering operations |

More detailed explanations of the architecture, database design and concurrency decisions are documented in the `docs/` directory.

---

## Deployment

The backend is deployed as a Render Web Service.

The production database is hosted on Neon PostgreSQL.

Production environment variables are configured through the Render dashboard rather than committed to the repository.

The frontend is deployed separately on Vercel and communicates with the backend through its production API URL.

- Frontend: [Live Application](https://out-there-bhtk.vercel.app/)
- Backend: [Render API](https://outthere-be.onrender.com/)

---

## My AI Usage

AI tools were used as development assistants throughout the project. The implementation, testing, debugging and final decisions were reviewed and validated during development.

### Tools Used

- **ChatGPT:** Used for understanding technical concepts, discussing architecture and database decisions, planning TDD milestones, reviewing implementation approaches, debugging errors and preparing technical documentation.
- **OpenAI Codex:** Used to assist with selected implementation tasks, including frontend development and changes involving event image URL support.

### How AI Was Used

AI assistance was used for:

- Discussing API structure and module responsibilities.
- Understanding PostgreSQL transactions and row-level locking.
- Planning unit and integration test cases.
- Investigating TypeScript, Node.js and PostgreSQL errors.
- Reviewing implementation approaches and potential edge cases.
- Assisting with frontend implementation.
- Preparing deployment and environment configuration.

### Reflection

AI helped reduce the time spent investigating unfamiliar concepts and debugging implementation issues. However, generated suggestions were not treated as automatically correct.

Technical decisions were discussed, code was tested locally, and database behaviour was verified through actual PostgreSQL integration and concurrency tests.

The project was developed incrementally, with particular attention to understanding why a solution was necessary rather than simply accepting generated code.

### AI Conversation History

The original AI conversation history used during the assessment is included in the `prompts/` directory.

The files are preserved in their original exported format, without summarisation or modification, except for redaction of sensitive information where necessary.

---

### AI Conversation References

The following conversations document the AI-assisted development process.

| Tool | Conversation | Purpose |
|---|---|---|
| ChatGPT | [Development Conversation](https://chatgpt.com/share/6b1d43b6-8a30-83e8-8744-82ff3914a305) | Architecture discussions, TDD guidance, debugging, database design and technical explanations |
| OpenAI Codex | [Implementation Conversation](https://chatgpt.com/s/cx_6b1d43d453348191a46ec83cd0400a30) | Code implementation assistance, frontend development and selected refactoring tasks |


## Development Approach

The backend was developed incrementally using Test-Driven Development.

Each major feature followed:

1. **Red:** Write tests describing the expected behaviour and verify that they fail.
2. **Green:** Implement the minimum code necessary to pass the tests.
3. **Refactor:** Improve the implementation while keeping the test suite passing.

Git commits were used to record meaningful development milestones, with AI co-authorship trailers added to AI-assisted commits.

This approach helped keep implementation changes focused and provided a record of the development process.

---

## Future Improvements

Potential improvements beyond the current implementation include:

- API rate limiting.
- Automated database migration execution during deployment.
- Structured application logging and monitoring.
- More comprehensive performance and load testing.
- Refresh-token support and token revocation.
- Automated deployment checks and CI workflows.

---




## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE.md)
- [API Reference](docs/API.md)
- [Testing Strategy](docs/TESTING.md)
- [Concurrency and Inventory Safety](docs/CONCURRENCY.md)

## AI Conversation References

- [ChatGPT Development Conversation](ADD_CHATGPT_LINK)
- [Codex Implementation Conversation](ADD_CODEX_LINK)

## License

This project was developed as part of the Incubyte Event Ticket Booking System assessment.

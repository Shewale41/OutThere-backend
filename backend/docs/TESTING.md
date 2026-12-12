# Testing Strategy

## 1. Overview

The backend follows a Test-Driven Development (TDD) workflow.

The development process follows three stages:

1. RED – Write tests that describe the expected behavior and confirm that they fail.
2. GREEN – Implement the minimum functionality required to make the tests pass.
3. REFACTOR – Improve the implementation while keeping the tests passing.

The backend uses Vitest for test execution and Supertest for HTTP integration testing.

## 2. Testing Stack

| Tool | Purpose |
|---|---|
| Vitest | Test runner and assertions |
| Supertest | HTTP endpoint testing |
| PostgreSQL | Persistent database used by integration and concurrency tests |

## 3. Types of Tests

### Unit Tests

Unit tests validate individual components in isolation.

Examples include:

- Request schema validation.
- Authentication and authorization middleware.
- Service-layer business rules.
- Invalid booking quantities.
- Booking cancellation rules.

### Integration Tests

Integration tests verify interactions between application components.

Examples include:

- User registration and login.
- Event creation and retrieval.
- Event search and filtering.
- Booking creation.
- Booking history.
- Booking cancellation.
- Authentication and authorization through HTTP endpoints.

### Database Concurrency Tests

Real PostgreSQL concurrency tests verify inventory correctness when multiple requests attempt to modify the same event simultaneously.

These tests use actual database transactions and row-level locking.

See [Concurrency](CONCURRENCY.md) for the recorded scenarios.

## 4. Test Coverage by Module

| Module | Areas Tested |
|---|---|
| Health | Application health and database readiness |
| Authentication | Registration, login and validation |
| Authorization | JWT verification and role restrictions |
| Events | Creation, retrieval, updates, deletion and search |
| Bookings | Creation, history, ownership and cancellation |
| Concurrency | Simultaneous booking and cancellation operations |

## 5. Recorded Test Results

The last recorded full backend test run completed with:

- 156 tests passed.
- 33 test files passed.

The real PostgreSQL concurrency test run also passed both scenarios:

- 50 simultaneous booking requests competing for 10 available tickets.
- 2 simultaneous cancellation requests for the same booking.

These are recorded development results. The complete test suite should be executed again before final submission.

## 6. Running Tests

Install dependencies:

```bash
npm install
```

Run the test suite:

```bash
npm test
```

Run the concurrency tests separately:

```bash
npx vitest run tests/integration/bookings.concurrency.test.ts
```

## 7. Manual API Testing

Postman was used to verify the API manually.

The registration workflow was verified against the following scenarios:

- Successful registration.
- Invalid email.
- Password shorter than the required minimum.
- Duplicate email.
- Case-insensitive duplicate email.
- Attempted admin-role injection.
- Correct database record creation.
- Password stored as a hash.

The booking workflow was also manually tested, including successful booking, failure cases, cancellation and inventory restoration.

## 8. Testing Philosophy

Tests were written before implementation wherever practical.

The goal was to validate expected behavior, catch regressions and verify important business rules rather than only test successful requests.

Particular attention was given to authentication, inventory correctness, booking ownership and cancellation behavior.
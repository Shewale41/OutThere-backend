# Concurrency and Inventory Safety

## 1. Problem

In a ticket booking system, multiple users may attempt to book tickets for the same event simultaneously.

Consider an event with only one ticket remaining.

If two requests read the available inventory before either request updates it, both requests may believe that a ticket is available.

Without proper concurrency control, this can result in overselling.

The backend uses PostgreSQL transactions and row-level locking to prevent this situation.

## 2. Transaction-Based Booking

The booking operation is performed inside a PostgreSQL transaction.

The high-level flow is:

```text
Booking Request
      |
      v
BEGIN TRANSACTION
      |
      v
Lock Event Row
(SELECT ... FOR UPDATE)
      |
      v
Validate Event
      |
      v
Check Available Inventory
      |
      v
Update Available Seats
      |
      v
Insert Booking Record
      |
      v
COMMIT
```

If any operation fails, the transaction is rolled back.

This ensures that inventory changes and booking creation are treated as one logical operation.

## 3. Row-Level Locking

The implementation uses:

```sql
SELECT *
FROM events
WHERE id = $1
FOR UPDATE;
```

`FOR UPDATE` locks the selected event row until the transaction completes.

When another transaction attempts to lock the same event row, it must wait until the existing transaction releases its lock.

This serializes competing booking operations for the same event.

It prevents multiple transactions from independently consuming the same available inventory.

## 4. Inventory Validation

After obtaining the event lock, the booking operation validates:

- The event exists.
- The event has not been soft-deleted.
- The event has not already started.
- Sufficient tickets are available.

Only after these checks does the transaction update inventory and insert the booking record.

If the request cannot be fulfilled, the transaction is rolled back.

## 5. Booking Cancellation

Cancellation also modifies both booking state and event inventory.

The cancellation process uses a transaction and row-level locks.

At a high level:

```text
Cancellation Request
        |
        v
BEGIN TRANSACTION
        |
        v
Identify Booking's Event
        |
        v
Lock Event Row
        |
        v
Lock Booking Row
        |
        v
Validate Ownership
        |
        v
Validate Booking Status
        |
        v
Validate Event Date
        |
        v
Mark Booking CANCELLED
        |
        v
Restore Available Seats
        |
        v
COMMIT
```

The application validates that:

- The booking belongs to the authenticated user.
- The booking is still confirmed.
- The event has not started.

The booking status update and inventory restoration happen within the same transaction.

This prevents an inventory restoration from being committed independently of the cancellation.

## 6. Preventing Duplicate Cancellation

Two requests may attempt to cancel the same booking at the same time.

The booking row is locked before its status is checked and updated.

Once one transaction successfully cancels the booking, the other transaction sees that the booking is no longer confirmed and cannot restore the inventory again.

The event lock is acquired before the booking lock in the cancellation workflow.

## 7. Real PostgreSQL Concurrency Testing

Concurrency was tested against a real PostgreSQL database rather than relying only on mocked repository behavior.

### Scenario 1: Simultaneous Booking

**Initial state:**
- Available tickets: 10
- Concurrent booking requests: 50
- Each request attempts to book one ticket.

**Recorded result:**

| Metric | Result |
|---|---:|
| Total requests | 50 |
| Successful bookings | 10 |
| Rejected bookings | 40 |
| Remaining inventory | 0 |
| Confirmed bookings | 10 |

The test verified that the system did not oversell the available inventory.

### Scenario 2: Simultaneous Cancellation

**Initial condition:**
- One confirmed booking.
- Two simultaneous cancellation attempts for that booking.

**Recorded result:**

| Metric | Result |
|---|---:|
| Cancellation requests | 2 |
| Successful cancellations | 1 |
| Rejected cancellations | 1 |
| Inventory restorations | 1 |

The test verified that the same booking could not restore inventory twice.

## 8. Key Takeaways

This implementation demonstrates the importance of handling concurrency at the database level.

Application-level checks alone are not sufficient when multiple requests can execute simultaneously.

Using PostgreSQL transactions and row-level locking allows the booking and cancellation workflows to maintain inventory consistency under concurrent requests.
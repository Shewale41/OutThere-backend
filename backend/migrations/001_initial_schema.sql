
-- =========================================
-- 1. CUSTOM ENUM TYPES
-- =========================================

CREATE TYPE user_role AS ENUM (
    'CUSTOMER',
    'ADMIN'
);

CREATE TYPE booking_status AS ENUM (
    'CONFIRMED',
    'CANCELLED'
);


-- =========================================
-- 2. USERS TABLE
-- =========================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    role user_role NOT NULL DEFAULT 'CUSTOMER',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- 3. EVENTS TABLE
-- =========================================

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    event_code VARCHAR(30) NOT NULL UNIQUE,

    name VARCHAR(150) NOT NULL,

    venue VARCHAR(200) NOT NULL,

    category VARCHAR(50) NOT NULL,

    event_date TIMESTAMPTZ NOT NULL,

    ticket_price NUMERIC(12, 2) NOT NULL,

    total_seats INTEGER NOT NULL,

    available_seats INTEGER NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT events_ticket_price_check
        CHECK (ticket_price >= 0),

    CONSTRAINT events_total_seats_check
        CHECK (total_seats >= 1),

    CONSTRAINT events_available_seats_check
        CHECK (
            available_seats >= 0
            AND available_seats <= total_seats
        )
);


-- =========================================
-- 4. BOOKINGS TABLE
-- =========================================

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,

    event_id UUID NOT NULL,

    tickets INTEGER NOT NULL,

    unit_price NUMERIC(12, 2) NOT NULL,

    total_price NUMERIC(12, 2) NOT NULL,

    status booking_status NOT NULL DEFAULT 'CONFIRMED',

    booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT bookings_user_fk
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT bookings_event_fk
        FOREIGN KEY (event_id)
        REFERENCES events(id)
        ON DELETE RESTRICT,

    CONSTRAINT bookings_tickets_check
        CHECK (tickets >= 1),

    CONSTRAINT bookings_unit_price_check
        CHECK (unit_price >= 0),

    CONSTRAINT bookings_total_price_check
        CHECK (total_price >= 0),

    CONSTRAINT bookings_total_price_consistency
        CHECK (total_price = unit_price * tickets)
);

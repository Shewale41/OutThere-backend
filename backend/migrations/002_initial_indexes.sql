
-- =========================================
-- 1. UPCOMING EVENTS
-- =========================================

CREATE INDEX idx_events_upcoming
ON events (event_date)
WHERE deleted_at IS NULL;


-- =========================================
-- 2. USER BOOKING HISTORY
-- =========================================

CREATE INDEX idx_bookings_user_history
ON bookings (user_id, booked_at DESC);


-- =========================================
-- 3. EVENT BOOKING LOOKUPS
-- =========================================

CREATE INDEX idx_bookings_event
ON bookings (event_id);

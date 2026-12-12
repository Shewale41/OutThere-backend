import { describe, it, expect } from "vitest";
import { createBookingSchema } from "../../src/modules/bookings/bookings.schema.js";

describe("createBookingSchema", () => {
  it("should accept a valid ticket quantity", () => {
    const result = createBookingSchema.safeParse({ tickets: 2 });

    expect(result.success).toBe(true);
  });

  it("should accept a minimum ticket quantity of 1", () => {
    const result = createBookingSchema.safeParse({ tickets: 1 });

    expect(result.success).toBe(true);
  });

  it("should reject zero tickets", () => {
    const result = createBookingSchema.safeParse({ tickets: 0 });

    expect(result.success).toBe(false);
  });

  it("should reject negative ticket quantities", () => {
    const result = createBookingSchema.safeParse({ tickets: -1 });

    expect(result.success).toBe(false);
  });

  it("should reject fractional ticket quantities", () => {
    const result = createBookingSchema.safeParse({ tickets: 1.5 });

    expect(result.success).toBe(false);
  });

  it("should reject string ticket quantities", () => {
    const result = createBookingSchema.safeParse({ tickets: "2" });

    expect(result.success).toBe(false);
  });

  it("should reject a missing ticket quantity", () => {
    const result = createBookingSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("should reject unexpected properties such as userId", () => {
    const result = createBookingSchema.safeParse({
      tickets: 2,
      userId: "123",
    });

    expect(result.success).toBe(false);
  });
});

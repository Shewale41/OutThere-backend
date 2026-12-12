import { describe, it, expect } from "vitest";
import { addSeatsSchema } from "../../src/modules/events/events.schema.js";

describe("addSeatsSchema", () => {
  it("should accept a positive integer", () => {
    expect(addSeatsSchema.safeParse({ seats: 50 }).success).toBe(true);
  });

  it("should reject zero seats", () => {
    expect(addSeatsSchema.safeParse({ seats: 0 }).success).toBe(false);
  });

  it("should reject negative seats", () => {
    expect(addSeatsSchema.safeParse({ seats: -5 }).success).toBe(false);
  });

  it("should reject fractional seats", () => {
    expect(addSeatsSchema.safeParse({ seats: 2.5 }).success).toBe(false);
  });

  it("should reject string values", () => {
    expect(addSeatsSchema.safeParse({ seats: "50" }).success).toBe(false);
  });

  it("should reject missing seats", () => {
    expect(addSeatsSchema.safeParse({}).success).toBe(false);
  });

  it("should reject unexpected properties", () => {
    expect(
      addSeatsSchema.safeParse({ seats: 50, admin: true }).success
    ).toBe(false);
  });
});
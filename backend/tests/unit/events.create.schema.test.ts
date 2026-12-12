
import { describe, it, expect } from "vitest";
import { createEventSchema } from "../../src/modules/events/events.schema.js";

describe("Create event schema", () => {
  const validEvent = {
    eventCode: "TECHCONF2027",
    name: "Tech Conference 2027",
    venue: "Pune Convention Centre",
    category: "CONFERENCE",
    eventDate: "2027-06-15T10:00:00.000Z",
    ticketPrice: 999,
    totalSeats: 500,
  };

  it("should accept valid event data", () => {
    const result = createEventSchema.safeParse(validEvent);

    expect(result.success).toBe(true);
  });

  it("should accept a valid optional image URL", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      imageUrl: "https://example.com/event.jpg",
    });

    expect(result.success).toBe(true);
  });

  it("should accept an event without an image URL", () => {
    const result = createEventSchema.safeParse(validEvent);

    expect(result.success).toBe(true);
  });

  it("should reject an invalid image URL", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      imageUrl: "not-a-url",
    });

    expect(result.success).toBe(false);
  });

  it("should reject unexpected properties", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      unexpected: true,
    });

    expect(result.success).toBe(false);
  });

  it("should reject missing required fields", () => {
    const { name, ...invalidEvent } = validEvent;

    const result = createEventSchema.safeParse(invalidEvent);

    expect(result.success).toBe(false);
  });

  it("should reject an invalid event date", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      eventDate: "not-a-date",
    });

    expect(result.success).toBe(false);
  });

  it("should reject a negative ticket price", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      ticketPrice: -100,
    });

    expect(result.success).toBe(false);
  });

  it("should reject a string ticket price", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      ticketPrice: "999",
    });

    expect(result.success).toBe(false);
  });

  it("should reject zero or negative total seats", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      totalSeats: 0,
    });

    expect(result.success).toBe(false);
  });

  it("should reject fractional total seats", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      totalSeats: 10.5,
    });

    expect(result.success).toBe(false);
  });
});

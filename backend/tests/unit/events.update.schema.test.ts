import { describe, it, expect } from "vitest";
import { updateEventSchema } from "../../src/modules/events/events.schema.js";

describe("Update event schema", () => {
  const validEvent = {
    eventCode: "TECHCONF2027",
    name: "Tech Conference 2027",
    venue: "Pune Convention Centre",
    category: "CONFERENCE",
    eventDate: "2027-06-15T10:00:00.000Z",
    ticketPrice: 999,
    totalSeats: 500,
  };

  it("should accept a valid image URL", () => {
    expect(updateEventSchema.safeParse({
      ...validEvent,
      imageUrl: "https://example.com/event.jpg",
    }).success).toBe(true);
  });

  it("should accept an omitted image URL", () => {
    expect(updateEventSchema.safeParse(validEvent).success).toBe(true);
  });

  it("should accept null to clear the image URL", () => {
    expect(updateEventSchema.safeParse({
      ...validEvent,
      imageUrl: null,
    }).success).toBe(true);
  });

  it("should reject an invalid image URL", () => {
    expect(updateEventSchema.safeParse({
      ...validEvent,
      imageUrl: "not-a-url",
    }).success).toBe(false);
  });

  it("should keep existing required-field validation", () => {
    const { name: _name, ...missingName } = validEvent;
    expect(updateEventSchema.safeParse(missingName).success).toBe(false);
  });
});

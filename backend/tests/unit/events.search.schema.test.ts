import { describe, it, expect } from "vitest";
import { searchEventsSchema } from "../../src/modules/events/events.schema.js";

describe("searchEventsSchema", () => {
  it("should accept an empty search query", () => {
    expect(searchEventsSchema.safeParse({}).success).toBe(true);
  });

  it("should accept valid search filters", () => {
    const result = searchEventsSchema.safeParse({
      name: "Tech",
      venue: "Pune",
      category: "Conference",
      dateFrom: "2027-01-01T00:00:00.000Z",
      dateTo: "2027-12-31T23:59:59.000Z",
      minPrice: "100",
      maxPrice: "1000",
    });

    expect(result.success).toBe(true);
  });

  it("should reject an invalid date", () => {
    const result = searchEventsSchema.safeParse({
      dateFrom: "not-a-date",
    });

    expect(result.success).toBe(false);
  });

  it("should reject negative prices", () => {
    const result = searchEventsSchema.safeParse({
      minPrice: "-100",
    });

    expect(result.success).toBe(false);
  });

  it("should reject non-numeric prices", () => {
    const result = searchEventsSchema.safeParse({
      minPrice: "cheap",
    });

    expect(result.success).toBe(false);
  });

  it("should reject minimum price greater than maximum price", () => {
    const result = searchEventsSchema.safeParse({
      minPrice: "1000",
      maxPrice: "500",
    });

    expect(result.success).toBe(false);
  });
});
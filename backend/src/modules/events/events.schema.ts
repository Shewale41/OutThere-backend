
import { z } from "zod";

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(255),
  venue: z.string().trim().min(1).max(255),
  category: z.string().trim().min(1).max(100),

  eventDate: z.iso.datetime(),

  ticketPrice: z.number().min(0).max(9999999999.99),

  totalSeats: z.number().int().positive(),
  imageUrl: z.string().url().optional(),
}).strict();

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = createEventSchema
  .extend({
    imageUrl: z.string().url().nullable().optional(),
  })
  .strict();

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const searchEventsSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).optional(),

    dateFrom: z.iso.datetime().optional(),
    dateTo: z.iso.datetime().optional(),

    minPrice: z.coerce.number().min(0).max(9999999999.99).optional(),
    maxPrice: z.coerce.number().min(0).max(9999999999.99).optional(),
  })
  .strict()
  .refine(
    (filters) =>
      !filters.dateFrom ||
      !filters.dateTo ||
      new Date(filters.dateFrom) <= new Date(filters.dateTo),
    {
      message: "Start date must be before or equal to end date",
      path: ["dateFrom"],
    }
  )
  .refine(
    (filters) =>
      filters.minPrice === undefined ||
      filters.maxPrice === undefined ||
      filters.minPrice <= filters.maxPrice,
    {
      message: "Minimum price must be less than or equal to maximum price",
      path: ["minPrice"],
    }
  );

export type SearchEventsInput = z.infer<typeof searchEventsSchema>;

export const addSeatsSchema = z
  .object({
    seats: z.number().int().positive(),
  })
  .strict();

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;

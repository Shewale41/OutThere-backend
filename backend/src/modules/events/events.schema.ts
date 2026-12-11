
import { z } from "zod";

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(255),
  venue: z.string().trim().min(1).max(255),
  category: z.string().trim().min(1).max(100),

  eventDate: z.iso.datetime(),

  ticketPrice: z.number().min(0).max(9999999999.99),

  totalSeats: z.number().int().positive(),
}).strict();

export type CreateEventInput = z.infer<typeof createEventSchema>;

import { z } from "zod";
import { dateSchema, objectIdSchema } from "./common.validation.js";

export const availableSlotSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({ date: dateSchema })
});

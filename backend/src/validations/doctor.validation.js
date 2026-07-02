import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.validation.js";

export const doctorListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: paginationQuerySchema
});

export const doctorIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}).optional()
});

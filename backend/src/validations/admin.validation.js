import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.validation.js";

export const adminListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: paginationQuerySchema.extend({
    status: z.enum(["pending", "approved", "rejected"]).optional(),
    role: z.enum(["CLIENT", "DOCTOR", "ADMIN"]).optional()
  })
});

export const adminIdParamSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}).optional()
});

export const blockDoctorSchema = z.object({
  body: z.object({ blocked: z.boolean() }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}).optional()
});

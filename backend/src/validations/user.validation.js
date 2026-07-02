import { z } from "zod";
import { requiredImageFileSchema } from "./common.validation.js";

export const updateProfileImageSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
  file: requiredImageFileSchema
});

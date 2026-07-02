import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

export const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:MM format");

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()), "Invalid date");

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1)
});

export const emptyRequestSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const optionalImageFileSchema = z.custom(
  (file) => file === undefined || (Buffer.isBuffer(file?.buffer) && file.buffer.length > 0),
  "Invalid image file"
).optional();

export const requiredImageFileSchema = z.custom(
  (file) => Buffer.isBuffer(file?.buffer) && file.buffer.length > 0,
  "Profile image is required"
);

export const weekdaySchema = z.enum([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
]);

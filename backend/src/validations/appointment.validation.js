import { z } from "zod";
import { dateSchema, objectIdSchema, paginationQuerySchema, timeSchema } from "./common.validation.js";

export const createAppointmentSchema = z.object({
  body: z.object({
    doctorId: objectIdSchema,
    date: dateSchema,
    startTime: timeSchema,
    endTime: timeSchema,
    message: z.string().trim().min(3, "Message must be at least 3 characters")
  }).refine((data) => data.startTime < data.endTime, {
    path: ["endTime"],
    message: "End time must be greater than start time"
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const appointmentIdParamSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}).optional()
});

export const doctorCancelSchema = z.object({
  body: z.object({
    appointmentsIds: z.array(objectIdSchema).min(1, "At least one appointment is required"),
    doctorMessage: z.string().trim().min(3, "Message to patients is required")
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const appointmentStatusSchema = z.object({
  body: z.object({
    status: z.enum(["confirmed", "completed"]),
    message: z.string().trim().optional()
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}).optional()
});

export const appointmentPageSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: paginationQuerySchema
});

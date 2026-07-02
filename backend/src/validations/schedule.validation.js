import { z } from "zod";
import { timeSchema, weekdaySchema } from "./common.validation.js";

export const createScheduleSchema = z.object({
  body: z
    .object({
      startTime: timeSchema,
      endTime: timeSchema,
      duration: z.coerce.number().int().positive("Duration must be greater than 0"),
      interval: z.coerce.number().int().min(0, "Interval cannot be negative"),
      breakStartTime: timeSchema.optional().or(z.literal("")),
      breakEndTime: timeSchema.optional().or(z.literal("")),
      availableDays: z.array(weekdaySchema).min(1, "Select at least one available day")
    })
    .superRefine((data, ctx) => {
      if (data.startTime >= data.endTime) {
        ctx.addIssue({ code: "custom", path: ["endTime"], message: "End time must be greater than start time" });
      }

      const hasBreakStart = Boolean(data.breakStartTime);
      const hasBreakEnd = Boolean(data.breakEndTime);
      if (hasBreakStart !== hasBreakEnd) {
        ctx.addIssue({ code: "custom", path: ["breakEndTime"], message: "Both break start and break end are required" });
      }

      if (hasBreakStart && hasBreakEnd) {
        if (data.breakStartTime >= data.breakEndTime) {
          ctx.addIssue({ code: "custom", path: ["breakEndTime"], message: "Break end must be greater than break start" });
        }
        if (data.breakStartTime < data.startTime || data.breakEndTime > data.endTime) {
          ctx.addIssue({ code: "custom", path: ["breakStartTime"], message: "Break must be inside working hours" });
        }
      }
    }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateScheduleSchema = z.object({
  body: z
    .object({
      startTime: timeSchema.optional(),
      endTime: timeSchema.optional(),
      availableDays: z.array(weekdaySchema).min(1).optional()
    })
    .refine((data) => Object.keys(data).length > 0, "At least one field is required")
    .superRefine((data, ctx) => {
      if (data.startTime && data.endTime && data.startTime >= data.endTime) {
        ctx.addIssue({ code: "custom", path: ["endTime"], message: "End time must be greater than start time" });
      }
    }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

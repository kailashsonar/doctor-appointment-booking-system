import { z } from "zod";
import { optionalImageFileSchema } from "./common.validation.js";

const baseRegisterBody = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters"),
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  password: z.string().min(4, "Password must be at least 4 characters")
});

export const registerUserSchema = z.object({
  body: baseRegisterBody,
  params: z.object({}).optional(),
  query: z.object({}).optional(),
  file: optionalImageFileSchema
});

export const registerDoctorSchema = z.object({
  body: baseRegisterBody.extend({
    location: z.string().trim().min(2, "Location is required"),
    specialization: z.string().trim().min(2, "Specialization is required")
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
  file: optionalImageFileSchema
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Enter a valid email").toLowerCase(),
    password: z.string().min(4, "Password must be at least 4 characters")
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const registerAdminSchema = z.object({
  body: baseRegisterBody.extend({
    setupKey: z.string().min(1, "Setup key is required")
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

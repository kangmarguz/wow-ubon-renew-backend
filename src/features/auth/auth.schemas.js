import { z } from "zod";

const phoneNumberSchema = z
  .string()
  .min(9, "กรุณากรอกเบอร์โทรให้ถูกต้อง")
  .max(20, "กรุณากรอกเบอร์โทรให้ถูกต้อง");

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phoneNumber: phoneNumberSchema,
    password: z.string().min(8)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    phoneNumber: phoneNumberSchema
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updatePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(8),
    newPassword: z.string().min(8)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const createPasswordResetRequestSchema = z.object({
  body: z.object({
    email: z.string().email(),
    phoneNumber: phoneNumberSchema
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const completePasswordResetSchema = z.object({
  body: z.object({
    newPassword: z.string().min(8)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

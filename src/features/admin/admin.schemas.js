import { z } from "zod";

export const moderationParamsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

export const rejectPlaceSchema = z.object({
  body: z.object({
    rejectionReason: z.string().min(3)
  }),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

export const updateUserRoleSchema = z.object({
  body: z.object({
    role: z.enum(["USER", "ADMIN"])
  }),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

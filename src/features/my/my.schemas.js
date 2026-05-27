import { z } from "zod";

export const myPlaceIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

export const updateMyPlaceVisibilitySchema = z.object({
  body: z.object({
    isActive: z.boolean()
  }),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

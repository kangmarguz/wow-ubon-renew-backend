import { z } from "zod";

const categoryEnum = z.enum(["RESTAURANT", "ACCOMMODATION", "ATTRACTION"]);

export const createPlaceSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    category: categoryEnum,
    description: z.string().min(20),
    address: z.string().min(5),
    district: z.string().min(2),
    latitude: z.number(),
    longitude: z.number(),
    imageIds: z.array(z.string()).min(1)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updatePlaceSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().min(20).optional(),
    address: z.string().min(5).optional(),
    district: z.string().min(2).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional()
  }),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

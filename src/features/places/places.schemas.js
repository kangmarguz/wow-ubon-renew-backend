import { z } from "zod";

const categoryEnum = z.enum(["RESTAURANT", "ACCOMMODATION", "ATTRACTION"]);
const imageSchema = z.object({
  publicId: z.string().min(1),
  url: z.string().url(),
  order: z.number().int().nonnegative().optional()
});

export const listPlacesSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    category: categoryEnum.optional(),
    district: z.string().optional(),
    sort: z.enum(["rating", "latest", "oldest", "reviews"]).optional(),
    page: z.string().optional(),
    search: z.string().optional()
  })
});

export const createPlaceSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    category: categoryEnum,
    description: z.string().min(20),
    address: z.string().min(5),
    phoneNumber: z.string().trim().min(8).optional().or(z.literal("")),
    district: z.string().min(2),
    latitude: z.number(),
    longitude: z.number(),
    images: z.array(imageSchema).min(1)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updatePlaceSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    category: categoryEnum.optional(),
    description: z.string().min(20).optional(),
    address: z.string().min(5).optional(),
    phoneNumber: z.string().trim().min(8).optional().or(z.literal("")),
    district: z.string().min(2).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    images: z.array(imageSchema).min(1).optional()
  }),
  params: z.object({
    id: z.string().min(1)
  }),
  query: z.object({}).optional()
});

export const placeSlugSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    slug: z.string().min(1)
  }),
  query: z.object({}).optional()
});

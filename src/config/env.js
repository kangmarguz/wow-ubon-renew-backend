import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  CORS_ORIGIN: z.string().optional(),
  CLIENT_URL: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_FOLDER: z.string().optional()
});

const parsedEnv = envSchema.parse(process.env);

function cleanOptionalString(value) {
  return typeof value === "string" ? value.trim() : value;
}

export const env = {
  ...parsedEnv,
  CORS_ORIGIN: cleanOptionalString(parsedEnv.CORS_ORIGIN) || cleanOptionalString(parsedEnv.CLIENT_URL) || "http://localhost:5173",
  CLIENT_URL: cleanOptionalString(parsedEnv.CLIENT_URL),
  CLOUDINARY_CLOUD_NAME: cleanOptionalString(parsedEnv.CLOUDINARY_CLOUD_NAME),
  CLOUDINARY_API_KEY: cleanOptionalString(parsedEnv.CLOUDINARY_API_KEY),
  CLOUDINARY_API_SECRET: cleanOptionalString(parsedEnv.CLOUDINARY_API_SECRET),
  CLOUDINARY_FOLDER: cleanOptionalString(parsedEnv.CLOUDINARY_FOLDER)
};

import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requirePasswordChangeResolved } from "../../middlewares/requirePasswordChangeResolved.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { uploadPlaceImages } from "./uploads.controller.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 8,
    fileSize: 5 * 1024 * 1024
  }
});

export const uploadsRouter = Router();

uploadsRouter.post(
  "/place-images",
  requireAuth,
  asyncHandler(requirePasswordChangeResolved),
  requireRole(["USER", "ADMIN"]),
  upload.array("images", 8),
  asyncHandler(uploadPlaceImages)
);

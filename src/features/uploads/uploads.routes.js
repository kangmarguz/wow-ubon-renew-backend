import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { uploadPlaceImages } from "./uploads.controller.js";

const upload = multer({
  limits: {
    files: 6,
    fileSize: 5 * 1024 * 1024
  }
});

export const uploadsRouter = Router();

uploadsRouter.post(
  "/place-images",
  requireAuth,
  requireRole(["USER", "ADMIN"]),
  upload.array("images", 6),
  uploadPlaceImages
);

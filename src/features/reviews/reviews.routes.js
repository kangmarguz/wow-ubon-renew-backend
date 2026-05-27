import { Router } from "express";
import { updateReview } from "./reviews.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requirePasswordChangeResolved } from "../../middlewares/requirePasswordChangeResolved.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { updateReviewSchema } from "./reviews.schemas.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const reviewsRouter = Router();

reviewsRouter.patch(
  "/:id",
  requireAuth,
  asyncHandler(requirePasswordChangeResolved),
  requireRole(["USER", "ADMIN"]),
  validateRequest(updateReviewSchema),
  asyncHandler(updateReview)
);

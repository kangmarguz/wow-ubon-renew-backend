import { Router } from "express";
import {
  createPlace,
  getPlaceBySlug,
  getPlaces,
  submitPlaceForReview,
  updatePlace
} from "./places.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { createPlaceSchema, listPlacesSchema, placeSlugSchema, updatePlaceSchema } from "./places.schemas.js";
import { createReviewSchema } from "../reviews/reviews.schemas.js";
import { createReview } from "../reviews/reviews.controller.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const placesRouter = Router();

placesRouter.get("/", validateRequest(listPlacesSchema), asyncHandler(getPlaces));
placesRouter.get("/:slug", validateRequest(placeSlugSchema), asyncHandler(getPlaceBySlug));
placesRouter.post("/", requireAuth, requireRole(["USER", "ADMIN"]), validateRequest(createPlaceSchema), asyncHandler(createPlace));
placesRouter.post("/:id/reviews", requireAuth, requireRole(["USER", "ADMIN"]), validateRequest(createReviewSchema), asyncHandler(createReview));
placesRouter.patch("/:id", requireAuth, validateRequest(updatePlaceSchema), asyncHandler(updatePlace));
placesRouter.post("/:id/submit-for-review", requireAuth, requireRole(["USER", "ADMIN"]), asyncHandler(submitPlaceForReview));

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
import { createPlaceSchema, updatePlaceSchema } from "./places.schemas.js";
import { createReviewSchema } from "../reviews/reviews.schemas.js";
import { createReview } from "../reviews/reviews.controller.js";

export const placesRouter = Router();

placesRouter.get("/", getPlaces);
placesRouter.get("/:slug", getPlaceBySlug);
placesRouter.post("/", requireAuth, requireRole(["USER", "ADMIN"]), validateRequest(createPlaceSchema), createPlace);
placesRouter.post("/:id/reviews", requireAuth, requireRole(["USER", "ADMIN"]), validateRequest(createReviewSchema), createReview);
placesRouter.patch("/:id", requireAuth, validateRequest(updatePlaceSchema), updatePlace);
placesRouter.post("/:id/submit-for-review", requireAuth, requireRole(["USER", "ADMIN"]), submitPlaceForReview);

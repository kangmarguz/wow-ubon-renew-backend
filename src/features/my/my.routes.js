import { Router } from "express";
import { getMyPlaceById, getMyPlaces, getMyReviews, updateMyPlaceVisibility } from "./my.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requirePasswordChangeResolved } from "../../middlewares/requirePasswordChangeResolved.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { myPlaceIdSchema, updateMyPlaceVisibilitySchema } from "./my.schemas.js";

export const myRouter = Router();

myRouter.get("/places", requireAuth, asyncHandler(requirePasswordChangeResolved), asyncHandler(getMyPlaces));
myRouter.get(
  "/places/:id",
  requireAuth,
  asyncHandler(requirePasswordChangeResolved),
  validateRequest(myPlaceIdSchema),
  asyncHandler(getMyPlaceById)
);
myRouter.patch(
  "/places/:id/visibility",
  requireAuth,
  asyncHandler(requirePasswordChangeResolved),
  validateRequest(updateMyPlaceVisibilitySchema),
  asyncHandler(updateMyPlaceVisibility)
);
myRouter.get("/reviews", requireAuth, asyncHandler(requirePasswordChangeResolved), asyncHandler(getMyReviews));

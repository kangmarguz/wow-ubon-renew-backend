import { Router } from "express";
import {
  activatePlace,
  approvePlace,
  deactivatePlace,
  deleteReview,
  getDashboardSummary,
  getPlaces,
  getPendingPlaces,
  getReviews,
  getUsers,
  hideReview,
  rejectPlace,
  updateUserRole
} from "./admin.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { moderationParamsSchema, rejectPlaceSchema, updateUserRoleSchema } from "./admin.schemas.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("ADMIN"));
adminRouter.get("/dashboard", asyncHandler(getDashboardSummary));
adminRouter.get("/places", asyncHandler(getPlaces));
adminRouter.get("/places/pending", asyncHandler(getPendingPlaces));
adminRouter.patch("/places/:id/activate", validateRequest(moderationParamsSchema), asyncHandler(activatePlace));
adminRouter.patch("/places/:id/approve", validateRequest(moderationParamsSchema), asyncHandler(approvePlace));
adminRouter.patch("/places/:id/reject", validateRequest(rejectPlaceSchema), asyncHandler(rejectPlace));
adminRouter.patch("/places/:id/deactivate", validateRequest(moderationParamsSchema), asyncHandler(deactivatePlace));
adminRouter.get("/reviews", asyncHandler(getReviews));
adminRouter.patch("/reviews/:id/hide", validateRequest(moderationParamsSchema), asyncHandler(hideReview));
adminRouter.delete("/reviews/:id", validateRequest(moderationParamsSchema), asyncHandler(deleteReview));
adminRouter.get("/users", asyncHandler(getUsers));
adminRouter.patch("/users/:id/role", validateRequest(updateUserRoleSchema), asyncHandler(updateUserRole));

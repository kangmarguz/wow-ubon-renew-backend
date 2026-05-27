import { Router } from "express";
import {
  activatePlace,
  approvePasswordReset,
  approvePlace,
  deactivatePlace,
  deleteReview,
  getDashboardSummary,
  getPasswordResetRequests,
  getPlaces,
  getPendingPlaces,
  getReviews,
  getUsers,
  hideReview,
  rejectPasswordReset,
  rejectPlace,
  updateUserRole
} from "./admin.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requirePasswordChangeResolved } from "../../middlewares/requirePasswordChangeResolved.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import {
  moderationParamsSchema,
  rejectPasswordResetRequestSchema,
  rejectPlaceSchema,
  updateUserRoleSchema
} from "./admin.schemas.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, asyncHandler(requirePasswordChangeResolved), requireRole("ADMIN"));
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
adminRouter.get("/password-reset-requests", asyncHandler(getPasswordResetRequests));
adminRouter.patch("/password-reset-requests/:id/approve", validateRequest(moderationParamsSchema), asyncHandler(approvePasswordReset));
adminRouter.patch(
  "/password-reset-requests/:id/reject",
  validateRequest(rejectPasswordResetRequestSchema),
  asyncHandler(rejectPasswordReset)
);

import { Router } from "express";
import {
  approvePlace,
  deleteReview,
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
adminRouter.get("/places/pending", asyncHandler(getPendingPlaces));
adminRouter.patch("/places/:id/approve", validateRequest(moderationParamsSchema), asyncHandler(approvePlace));
adminRouter.patch("/places/:id/reject", validateRequest(rejectPlaceSchema), asyncHandler(rejectPlace));
adminRouter.get("/reviews", asyncHandler(getReviews));
adminRouter.patch("/reviews/:id/hide", validateRequest(moderationParamsSchema), asyncHandler(hideReview));
adminRouter.delete("/reviews/:id", validateRequest(moderationParamsSchema), asyncHandler(deleteReview));
adminRouter.get("/users", asyncHandler(getUsers));
adminRouter.patch("/users/:id/role", validateRequest(updateUserRoleSchema), asyncHandler(updateUserRole));

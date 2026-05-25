import { Router } from "express";
import {
  approvePlace,
  deleteReview,
  getPendingPlaces,
  getUsers,
  hideReview,
  rejectPlace,
  updateUserRole
} from "./admin.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("ADMIN"));
adminRouter.get("/places/pending", getPendingPlaces);
adminRouter.patch("/places/:id/approve", approvePlace);
adminRouter.patch("/places/:id/reject", rejectPlace);
adminRouter.patch("/reviews/:id/hide", hideReview);
adminRouter.delete("/reviews/:id", deleteReview);
adminRouter.get("/users", getUsers);
adminRouter.patch("/users/:id/role", updateUserRole);

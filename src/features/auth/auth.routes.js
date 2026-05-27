import { Router } from "express";
import { completePasswordReset, getMe, login, register, requestPasswordReset, updatePassword, updateProfile } from "./auth.controller.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import {
  completePasswordResetSchema,
  createPasswordResetRequestSchema,
  loginSchema,
  registerSchema,
  updatePasswordSchema,
  updateProfileSchema
} from "./auth.schemas.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requirePasswordChangeResolved } from "../../middlewares/requirePasswordChangeResolved.js";
import { authRateLimiter } from "../../middlewares/authRateLimiter.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const authRouter = Router();

authRouter.post("/register", authRateLimiter, validateRequest(registerSchema), asyncHandler(register));
authRouter.post("/login", authRateLimiter, validateRequest(loginSchema), asyncHandler(login));
authRouter.post(
  "/password-reset-requests",
  authRateLimiter,
  validateRequest(createPasswordResetRequestSchema),
  asyncHandler(requestPasswordReset)
);
authRouter.get("/me", requireAuth, asyncHandler(getMe));
authRouter.patch(
  "/profile",
  requireAuth,
  asyncHandler(requirePasswordChangeResolved),
  validateRequest(updateProfileSchema),
  asyncHandler(updateProfile)
);
authRouter.patch("/password", requireAuth, validateRequest(updatePasswordSchema), asyncHandler(updatePassword));
authRouter.patch(
  "/complete-password-reset",
  requireAuth,
  validateRequest(completePasswordResetSchema),
  asyncHandler(completePasswordReset)
);

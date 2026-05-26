import { Router } from "express";
import { getMe, login, register, updatePassword, updateProfile } from "./auth.controller.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { loginSchema, registerSchema, updatePasswordSchema, updateProfileSchema } from "./auth.schemas.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { authRateLimiter } from "../../middlewares/authRateLimiter.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const authRouter = Router();

authRouter.post("/register", authRateLimiter, validateRequest(registerSchema), asyncHandler(register));
authRouter.post("/login", authRateLimiter, validateRequest(loginSchema), asyncHandler(login));
authRouter.get("/me", requireAuth, asyncHandler(getMe));
authRouter.patch("/profile", requireAuth, validateRequest(updateProfileSchema), asyncHandler(updateProfile));
authRouter.patch("/password", requireAuth, validateRequest(updatePasswordSchema), asyncHandler(updatePassword));

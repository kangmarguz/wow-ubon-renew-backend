import { Router } from "express";
import { getMyPlaces, getMyReviews } from "./my.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const myRouter = Router();

myRouter.get("/places", requireAuth, asyncHandler(getMyPlaces));
myRouter.get("/reviews", requireAuth, asyncHandler(getMyReviews));

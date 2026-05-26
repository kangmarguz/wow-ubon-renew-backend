import { Router } from "express";
import { getMyPlaceById, getMyPlaces, getMyReviews } from "./my.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { myPlaceIdSchema } from "./my.schemas.js";

export const myRouter = Router();

myRouter.get("/places", requireAuth, asyncHandler(getMyPlaces));
myRouter.get("/places/:id", requireAuth, validateRequest(myPlaceIdSchema), asyncHandler(getMyPlaceById));
myRouter.get("/reviews", requireAuth, asyncHandler(getMyReviews));

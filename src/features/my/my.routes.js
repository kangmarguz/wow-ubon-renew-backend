import { Router } from "express";
import { getMyPlaces, getMyReviews } from "./my.controller.js";
import { requireAuth } from "../../middlewares/requireAuth.js";

export const myRouter = Router();

myRouter.get("/places", requireAuth, getMyPlaces);
myRouter.get("/reviews", requireAuth, getMyReviews);

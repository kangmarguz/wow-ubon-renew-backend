import { Router } from "express";
import { adminRouter } from "../features/admin/admin.routes.js";
import { authRouter } from "../features/auth/auth.routes.js";
import { myRouter } from "../features/my/my.routes.js";
import { placesRouter } from "../features/places/places.routes.js";
import { reviewsRouter } from "../features/reviews/reviews.routes.js";
import { uploadsRouter } from "../features/uploads/uploads.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/places", placesRouter);
apiRouter.use("/reviews", reviewsRouter);
apiRouter.use("/my", myRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/uploads", uploadsRouter);

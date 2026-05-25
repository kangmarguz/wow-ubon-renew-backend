import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { createHttpError } from "../lib/createHttpError.js";

export function requireAuth(request, _response, next) {
  const authorizationHeader = request.headers.authorization;
  const token = authorizationHeader?.startsWith("Bearer ")
    ? authorizationHeader.slice("Bearer ".length)
    : null;

  if (!token) {
    return next(createHttpError(401, "Unauthorized"));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    request.user = payload;
    return next();
  } catch (_error) {
    return next(createHttpError(401, "Invalid token"));
  }
}

import { createHttpError } from "../lib/createHttpError.js";

export function requireRole(roles) {
  const normalizedRoles = Array.isArray(roles) ? roles : [roles];

  return (request, _response, next) => {
    if (!request.user || !normalizedRoles.includes(request.user.role)) {
      return next(createHttpError(403, "Forbidden"));
    }

    return next();
  };
}

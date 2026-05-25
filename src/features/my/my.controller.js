import { createApiResponse } from "../../lib/createApiResponse.js";

export function getMyPlaces(request, response) {
  response.json(
    createApiResponse({
      ownerId: request.user.sub,
      places: []
    })
  );
}

export function getMyReviews(request, response) {
  response.json(
    createApiResponse({
      ownerId: request.user.sub,
      reviews: []
    })
  );
}

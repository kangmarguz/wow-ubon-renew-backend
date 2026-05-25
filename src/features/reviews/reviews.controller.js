import { createApiResponse } from "../../lib/createApiResponse.js";

export function createReview(request, response) {
  response.status(201).json(
    createApiResponse(
      {
        placeId: request.params.id,
        payload: request.validated.body
      },
      "Review creation scaffold ready"
    )
  );
}

export function updateReview(request, response) {
  response.json(
    createApiResponse(
      {
        reviewId: request.params.id,
        payload: request.validated.body
      },
      "Review update scaffold ready"
    )
  );
}

import { createApiResponse } from "../../lib/createApiResponse.js";

export function getPlaces(_request, response) {
  response.json(
    createApiResponse({
      places: []
    })
  );
}

export function getPlaceBySlug(request, response) {
  response.json(
    createApiResponse({
      slug: request.params.slug,
      place: null
    })
  );
}

export function createPlace(request, response) {
  response.status(201).json(
    createApiResponse(
      {
        submittedBy: request.user,
        payload: request.validated.body
      },
      "Place creation scaffold ready"
    )
  );
}

export function updatePlace(request, response) {
  response.json(
    createApiResponse(
      {
        placeId: request.params.id,
        payload: request.validated.body
      },
      "Place update scaffold ready"
    )
  );
}

export function submitPlaceForReview(request, response) {
  response.json(
    createApiResponse(
      {
        placeId: request.params.id,
        nextStatus: "PENDING"
      },
      "Place resubmission scaffold ready"
    )
  );
}

import { createApiResponse } from "../../lib/createApiResponse.js";

export function getPendingPlaces(_request, response) {
  response.json(
    createApiResponse({
      places: []
    })
  );
}

export function approvePlace(request, response) {
  response.json(
    createApiResponse(
      {
        placeId: request.params.id,
        status: "APPROVED"
      },
      "Place approval scaffold ready"
    )
  );
}

export function rejectPlace(request, response) {
  response.json(
    createApiResponse(
      {
        placeId: request.params.id,
        status: "REJECTED"
      },
      "Place rejection scaffold ready"
    )
  );
}

export function hideReview(request, response) {
  response.json(
    createApiResponse(
      {
        reviewId: request.params.id,
        status: "HIDDEN"
      },
      "Review hide scaffold ready"
    )
  );
}

export function deleteReview(request, response) {
  response.json(
    createApiResponse(
      {
        reviewId: request.params.id
      },
      "Review delete scaffold ready"
    )
  );
}

export function getUsers(_request, response) {
  response.json(
    createApiResponse({
      users: []
    })
  );
}

export function updateUserRole(request, response) {
  response.json(
    createApiResponse(
      {
        userId: request.params.id,
        role: request.body.role
      },
      "User role scaffold ready"
    )
  );
}

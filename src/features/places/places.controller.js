import { createApiResponse } from "../../lib/createApiResponse.js";
import {
  createPlaceForUser,
  findApprovedPlaceBySlug,
  listApprovedPlaces,
  resubmitPlaceForReview,
  updatePlaceForActor
} from "./places.service.js";

export async function getPlaces(request, response) {
  const result = await listApprovedPlaces(request.validated?.query || request.query);

  response.json(
    createApiResponse(result)
  );
}

export async function getPlaceBySlug(request, response) {
  const place = await findApprovedPlaceBySlug(request.params.slug);

  response.json(
    createApiResponse({
      place
    })
  );
}

export async function createPlace(request, response) {
  const place = await createPlaceForUser(request.user.sub, request.validated.body);

  response.status(201).json(
    createApiResponse(
      {
        place
      },
      "Place created and submitted for approval"
    )
  );
}

export async function updatePlace(request, response) {
  const place = await updatePlaceForActor(request.params.id, request.user, request.validated.body);

  response.json(
    createApiResponse(
      {
        place
      },
      "Place updated"
    )
  );
}

export async function submitPlaceForReview(request, response) {
  const place = await resubmitPlaceForReview(request.params.id, request.user);

  response.json(
    createApiResponse(
      {
        place
      },
      "Place resubmitted for review"
    )
  );
}

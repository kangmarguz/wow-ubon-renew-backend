import { createApiResponse } from "../../lib/createApiResponse.js";
import { createReviewForUser, updateReviewForUser } from "./reviews.service.js";

export async function createReview(request, response) {
  const review = await createReviewForUser(request.params.id, request.user.sub, request.validated.body);

  response.status(201).json(
    createApiResponse(
      {
        review
      },
      "Review created"
    )
  );
}

export async function updateReview(request, response) {
  const review = await updateReviewForUser(request.params.id, request.user, request.validated.body);

  response.json(
    createApiResponse(
      {
        review
      },
      "Review updated"
    )
  );
}

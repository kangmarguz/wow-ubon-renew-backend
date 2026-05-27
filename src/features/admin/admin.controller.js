import { createApiResponse } from "../../lib/createApiResponse.js";
import { approvePasswordResetRequest, rejectPasswordResetRequest } from "../auth/auth.service.js";
import {
  activatePlaceByAdmin,
  approvePlaceByAdmin,
  deactivatePlaceByAdmin,
  listPendingPlaces,
  listPlacesForAdmin,
  rejectPlaceByAdmin
} from "../places/places.service.js";
import { deleteReviewByAdmin, hideReviewByAdmin, listReviewsForAdmin } from "../reviews/reviews.service.js";
import { getDashboardSummaryData, listPasswordResetRequestsForAdmin, listUsersForAdmin, updateUserRoleByAdmin } from "./admin.service.js";

export async function getDashboardSummary(_request, response) {
  const summary = await getDashboardSummaryData();

  response.json(
    createApiResponse({
      summary
    })
  );
}

export async function getPlaces(_request, response) {
  const places = await listPlacesForAdmin();

  response.json(
    createApiResponse({
      places
    })
  );
}

export async function getPendingPlaces(_request, response) {
  const places = await listPendingPlaces();

  response.json(
    createApiResponse({
      places
    })
  );
}

export async function approvePlace(request, response) {
  const place = await approvePlaceByAdmin(request.params.id, request.user.sub);

  response.json(
    createApiResponse(
      {
        place
      },
      "Place approved"
    )
  );
}

export async function rejectPlace(request, response) {
  const place = await rejectPlaceByAdmin(request.params.id, request.user.sub, request.validated.body.rejectionReason);

  response.json(
    createApiResponse(
      {
        place
      },
      "Place rejected"
    )
  );
}

export async function deactivatePlace(request, response) {
  const place = await deactivatePlaceByAdmin(request.params.id, request.user.sub);

  response.json(
    createApiResponse(
      {
        place
      },
      "Place deactivated"
    )
  );
}

export async function activatePlace(request, response) {
  const place = await activatePlaceByAdmin(request.params.id, request.user.sub);

  response.json(
    createApiResponse(
      {
        place
      },
      "Place reactivated and moved to pending review"
    )
  );
}

export async function hideReview(request, response) {
  const review = await hideReviewByAdmin(request.params.id);

  response.json(
    createApiResponse(
      {
        review
      },
      "Review hidden"
    )
  );
}

export async function deleteReview(request, response) {
  const review = await deleteReviewByAdmin(request.params.id);

  response.json(
    createApiResponse(
      {
        review
      },
      "Review deleted"
    )
  );
}

export async function getReviews(_request, response) {
  const reviews = await listReviewsForAdmin();

  response.json(
    createApiResponse({
      reviews
    })
  );
}

export async function getUsers(_request, response) {
  const users = await listUsersForAdmin();

  response.json(
    createApiResponse({
      users
    })
  );
}

export async function updateUserRole(request, response) {
  const user = await updateUserRoleByAdmin(request.params.id, request.validated.body.role);

  response.json(
    createApiResponse(
      {
        user
      },
      "User role updated"
    )
  );
}

export async function getPasswordResetRequests(_request, response) {
  const requests = await listPasswordResetRequestsForAdmin();

  response.json(
    createApiResponse({
      requests
    })
  );
}

export async function approvePasswordReset(request, response) {
  const requestRecord = await approvePasswordResetRequest(request.params.id, request.user.sub);

  response.json(
    createApiResponse(
      {
        request: requestRecord
      },
      "Password reset request approved"
    )
  );
}

export async function rejectPasswordReset(request, response) {
  const requestRecord = await rejectPasswordResetRequest(request.params.id, request.user.sub, request.validated.body.rejectReason);

  response.json(
    createApiResponse(
      {
        request: requestRecord
      },
      "Password reset request rejected"
    )
  );
}

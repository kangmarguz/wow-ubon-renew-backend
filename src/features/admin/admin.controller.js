import { createApiResponse } from "../../lib/createApiResponse.js";
import { prisma } from "../../config/prisma.js";
import {
  activatePlaceByAdmin,
  approvePlaceByAdmin,
  deactivatePlaceByAdmin,
  listPendingPlaces,
  listPlacesForAdmin,
  rejectPlaceByAdmin
} from "../places/places.service.js";
import { deleteReviewByAdmin, hideReviewByAdmin, listReviewsForAdmin } from "../reviews/reviews.service.js";

export async function getDashboardSummary(_request, response) {
  const [
    pendingPlaces,
    approvedPlaces,
    inactivePlaces,
    visibleReviews,
    hiddenReviews,
    totalUsers,
    adminUsers,
    recentPendingPlaces,
    recentReviews
  ] = await Promise.all([
    prisma.place.count({
      where: {
        status: "PENDING",
        isActive: true
      }
    }),
    prisma.place.count({
      where: {
        status: "APPROVED",
        isActive: true
      }
    }),
    prisma.place.count({
      where: {
        isActive: false
      }
    }),
    prisma.review.count({
      where: {
        status: "VISIBLE"
      }
    }),
    prisma.review.count({
      where: {
        status: "HIDDEN"
      }
    }),
    prisma.user.count(),
    prisma.user.count({
      where: {
        role: "ADMIN"
      }
    }),
    prisma.place.findMany({
      where: {
        status: "PENDING",
        isActive: true
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 5,
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        district: true,
        createdAt: true,
        createdBy: {
          select: {
            name: true
          }
        }
      }
    }),
    prisma.review.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 5,
      select: {
        id: true,
        rating: true,
        content: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            name: true
          }
        },
        place: {
          select: {
            name: true,
            slug: true
          }
        }
      }
    })
  ]);

  response.json(
    createApiResponse({
      summary: {
        pendingPlaces,
        approvedPlaces,
        inactivePlaces,
        visibleReviews,
        hiddenReviews,
        totalUsers,
        adminUsers,
        recentPendingPlaces,
        recentReviews
      }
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
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  response.json(
    createApiResponse({
      users
    })
  );
}

export async function updateUserRole(request, response) {
  const user = await prisma.user.update({
    where: { id: request.params.id },
    data: {
      role: request.validated.body.role
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });

  response.json(
    createApiResponse(
      {
        user
      },
      "User role updated"
    )
  );
}

import { prisma } from "../../config/prisma.js";
import { createHttpError } from "../../lib/createHttpError.js";

async function recalculatePlaceRating(placeId) {
  const aggregates = await prisma.review.aggregate({
    where: {
      placeId,
      status: "VISIBLE"
    },
    _avg: {
      rating: true
    },
    _count: {
      id: true
    }
  });

  await prisma.place.update({
    where: { id: placeId },
    data: {
      averageRating: aggregates._avg.rating || 0,
      reviewCount: aggregates._count.id || 0
    }
  });
}

export async function createReviewForUser(placeId, userId, payload) {
  const place = await prisma.place.findFirst({
    where: {
      id: placeId,
      isActive: true,
      status: "APPROVED"
    }
  });

  if (!place) {
    throw createHttpError(404, "Active approved place not found");
  }

  if (place.createdById === userId) {
    throw createHttpError(403, "You cannot review your own place");
  }

  const existingReview = await prisma.review.findUnique({
    where: {
      placeId_userId: {
        placeId,
        userId
      }
    }
  });

  if (existingReview) {
    throw createHttpError(409, "You have already reviewed this place");
  }

  const review = await prisma.review.create({
    data: {
      placeId,
      userId,
      rating: payload.rating,
      content: payload.content
    },
    include: {
      user: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });

  await recalculatePlaceRating(placeId);

  return review;
}

export async function updateReviewForUser(reviewId, actor, payload) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId }
  });

  if (!review) {
    throw createHttpError(404, "Review not found");
  }

  if (actor.role !== "ADMIN" && review.userId !== actor.sub) {
    throw createHttpError(403, "Forbidden");
  }

  const updatedReview = await prisma.review.update({
    where: { id: reviewId },
    data: payload,
    include: {
      user: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });

  await recalculatePlaceRating(review.placeId);

  return updatedReview;
}

export async function hideReviewByAdmin(reviewId) {
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { status: "HIDDEN" }
  });

  await recalculatePlaceRating(review.placeId);
  return review;
}

export async function deleteReviewByAdmin(reviewId) {
  const review = await prisma.review.delete({
    where: { id: reviewId }
  });

  await recalculatePlaceRating(review.placeId);
  return review;
}

export async function listReviewsForAdmin() {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      place: {
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          district: true
        }
      }
    }
  });
}

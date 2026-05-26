export const reviewAuthorInclude = {
  user: {
    select: {
      id: true,
      name: true
    }
  }
};

export const adminReviewInclude = {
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
};

export async function recalculatePlaceRating(prisma, placeId) {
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

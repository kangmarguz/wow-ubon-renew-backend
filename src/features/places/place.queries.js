export const placeCoverImageInclude = {
  images: {
    orderBy: { order: "asc" },
    take: 1
  }
};

export const placeDetailInclude = {
  createdBy: {
    select: {
      id: true,
      name: true
    }
  },
  images: {
    orderBy: { order: "asc" }
  },
  reviews: {
    where: { status: "VISIBLE" },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true
        }
      }
    }
  }
};

export const adminPlaceInclude = {
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true
    }
  },
  images: {
    orderBy: { order: "asc" },
    take: 1
  }
};

export function buildApprovedPlacesWhere({ category, district, search }) {
  return {
    isActive: true,
    status: "APPROVED",
    ...(category ? { category } : {}),
    ...(district ? { district: { contains: district, mode: "insensitive" } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { district: { contains: search, mode: "insensitive" } }
          ]
        }
      : {})
  };
}

export function buildApprovedPlacesOrderBy(sort) {
  if (sort === "latest") {
    return { createdAt: "desc" };
  }

  if (sort === "oldest") {
    return { createdAt: "asc" };
  }

  if (sort === "reviews") {
    return { reviewCount: "desc" };
  }

  return { averageRating: "desc" };
}

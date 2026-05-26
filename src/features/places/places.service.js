import { prisma } from "../../config/prisma.js";
import { cloudinary } from "../../config/cloudinary.js";
import { createHttpError } from "../../lib/createHttpError.js";
import { buildUniqueSlug, slugify } from "./place.helpers.js";

async function generatePlaceSlug(name, placeIdToIgnore) {
  const baseSlug = slugify(name) || "place";
  let suffix = 0;

  while (true) {
    const nextSlug = suffix === 0 ? baseSlug : buildUniqueSlug(baseSlug, suffix - 1);
    const existingPlace = await prisma.place.findUnique({
      where: { slug: nextSlug }
    });

    if (!existingPlace || existingPlace.id === placeIdToIgnore) {
      return nextSlug;
    }

    suffix += 1;
  }
}

async function deleteImagesFromCloudinary(publicIds) {
  const filteredPublicIds = publicIds.filter(Boolean);

  if (filteredPublicIds.length === 0) {
    return;
  }

  const deletionResults = await Promise.all(
    filteredPublicIds.map(async (publicId) => {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image"
      });

      if (!["ok", "not found"].includes(result.result)) {
        throw createHttpError(502, `Failed to delete image from Cloudinary: ${publicId}`);
      }

      return result;
    })
  );

  return deletionResults;
}

async function createAdminActionLog(tx, { adminId, placeId, action, note }) {
  return tx.adminActionLog.create({
    data: {
      adminId,
      placeId,
      action,
      note: note || null
    }
  });
}

function toPlaceListItem(place) {
  return {
    id: place.id,
    name: place.name,
    slug: place.slug,
    isActive: place.isActive,
    category: place.category,
    phoneNumber: place.phoneNumber,
    district: place.district,
    province: place.province,
    averageRating: place.averageRating,
    reviewCount: place.reviewCount,
    status: place.status,
    rejectionReason: place.rejectionReason,
    coverImage: place.images[0]?.url || null,
    latitude: place.latitude,
    longitude: place.longitude,
    createdAt: place.createdAt,
    updatedAt: place.updatedAt
  };
}

function toPlaceDetail(place) {
  return {
    id: place.id,
    name: place.name,
    slug: place.slug,
    isActive: place.isActive,
    category: place.category,
    description: place.description,
    address: place.address,
    phoneNumber: place.phoneNumber,
    district: place.district,
    province: place.province,
    latitude: place.latitude,
    longitude: place.longitude,
    averageRating: place.averageRating,
    reviewCount: place.reviewCount,
    status: place.status,
    rejectionReason: place.rejectionReason,
    createdAt: place.createdAt,
    updatedAt: place.updatedAt,
    createdBy: place.createdBy
      ? {
          id: place.createdBy.id,
          name: place.createdBy.name
        }
      : null,
    images: place.images.map((image) => ({
      id: image.id,
      publicId: image.publicId,
      url: image.url,
      order: image.order
    })),
    reviews: place.reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      content: review.content,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
      user: {
        id: review.user.id,
        name: review.user.name
      }
    }))
  };
}

export async function listApprovedPlaces({ category, district, search, sort, page }) {
  const pageNumber = Number(page) > 0 ? Number(page) : 1;
  const pageSize = 12;
  const skip = (pageNumber - 1) * pageSize;

  const where = {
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

  const orderBy =
    sort === "latest"
      ? { createdAt: "desc" }
      : sort === "oldest"
        ? { createdAt: "asc" }
        : sort === "reviews"
          ? { reviewCount: "desc" }
          : { averageRating: "desc" };

  const [places, total] = await Promise.all([
    prisma.place.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: {
        images: {
          orderBy: { order: "asc" },
          take: 1
        }
      }
    }),
    prisma.place.count({ where })
  ]);

  return {
    items: places.map(toPlaceListItem),
    pagination: {
      page: pageNumber,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize)
    }
  };
}

export async function findApprovedPlaceBySlug(slug) {
  const place = await prisma.place.findFirst({
    where: {
      slug,
      isActive: true,
      status: "APPROVED"
    },
    include: {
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
    }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return toPlaceDetail(place);
}

export async function findPlaceByIdForActor(placeId, actor) {
  const place = await prisma.place.findUnique({
    where: { id: placeId },
    include: {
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
    }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  const isAdmin = actor.role === "ADMIN";
  const isOwner = place.createdById === actor.sub;

  if (!isAdmin && !isOwner) {
    throw createHttpError(403, "Forbidden");
  }

  return toPlaceDetail(place);
}

export async function createPlaceForUser(userId, payload) {
  const slug = await generatePlaceSlug(payload.name);

  const place = await prisma.place.create({
    data: {
      name: payload.name,
      slug,
      category: payload.category,
      description: payload.description,
      address: payload.address,
      phoneNumber: payload.phoneNumber || null,
      district: payload.district,
      latitude: payload.latitude,
      longitude: payload.longitude,
      createdById: userId,
      images: {
        create: payload.images.map((image, index) => ({
          publicId: image.publicId,
          url: image.url,
          order: image.order ?? index
        }))
      }
    },
    include: {
      images: {
        orderBy: { order: "asc" }
      }
    }
  });

  return toPlaceListItem(place);
}

export async function updatePlaceForActor(placeId, actor, payload) {
  const place = await prisma.place.findUnique({
    where: { id: placeId },
    include: {
      images: true
    }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  const isAdmin = actor.role === "ADMIN";
  const isOwner = place.createdById === actor.sub;

  if (!isAdmin && !isOwner) {
    throw createHttpError(403, "Forbidden");
  }

  if (!isAdmin && !["PENDING", "REJECTED", "APPROVED"].includes(place.status)) {
    throw createHttpError(403, "You can only edit your own place before it is archived");
  }

  const nextSlug = payload.name ? await generatePlaceSlug(payload.name, place.id) : place.slug;
  const nextPayload = {
    ...payload,
    ...(Object.prototype.hasOwnProperty.call(payload, "phoneNumber")
      ? { phoneNumber: payload.phoneNumber || null }
      : {})
  };

  if (nextPayload.images) {
    const retainedPublicIds = new Set(nextPayload.images.map((image) => image.publicId).filter(Boolean));
    const removedImagePublicIds = place.images
      .filter((image) => !retainedPublicIds.has(image.publicId))
      .map((image) => image.publicId);

    await deleteImagesFromCloudinary(removedImagePublicIds);
  }

  const updatedPlace = await prisma.place.update({
    where: { id: place.id },
    data: {
      ...nextPayload,
      slug: nextSlug,
      ...(nextPayload.images
        ? {
            images: {
              deleteMany: {},
              create: nextPayload.images.map((image, index) => ({
                publicId: image.publicId,
                url: image.url,
                order: image.order ?? index
              }))
            }
          }
        : {}),
      ...(isOwner && !isAdmin
        ? {
            status: "PENDING",
            rejectionReason: null,
            approvedAt: null,
            approvedById: null
          }
        : {})
    },
    include: {
      images: {
        orderBy: { order: "asc" },
        take: 1
      }
    }
  });

  return toPlaceListItem(updatedPlace);
}

export async function resubmitPlaceForReview(placeId, actor) {
  const place = await prisma.place.findUnique({
    where: { id: placeId }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  const isAdmin = actor.role === "ADMIN";
  const isOwner = place.createdById === actor.sub;

  if (!isAdmin && !isOwner) {
    throw createHttpError(403, "Forbidden");
  }

  if (place.status !== "REJECTED") {
    throw createHttpError(400, "Only rejected places can be resubmitted");
  }

  const updatedPlace = await prisma.place.update({
    where: { id: place.id },
    data: {
      status: "PENDING",
      rejectionReason: null,
      approvedAt: null,
      approvedById: null
    },
    include: {
      images: {
        orderBy: { order: "asc" },
        take: 1
      }
    }
  });

  return toPlaceListItem(updatedPlace);
}

export async function listPlacesByOwner(userId) {
  const places = await prisma.place.findMany({
    where: { createdById: userId },
    orderBy: { createdAt: "desc" },
    include: {
      images: {
        orderBy: { order: "asc" },
        take: 1
      }
    }
  });

  return places.map(toPlaceListItem);
}

export async function listPendingPlaces() {
  return prisma.place.findMany({
    where: {
      status: "PENDING",
      isActive: true
    },
    orderBy: { createdAt: "asc" },
    include: {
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
    }
  });
}

export async function listPlacesForAdmin() {
  return prisma.place.findMany({
    orderBy: { createdAt: "desc" },
    include: {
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
    }
  });
}

export async function approvePlaceByAdmin(placeId, adminId) {
  const place = await prisma.place.findUnique({
    where: { id: placeId }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return prisma.$transaction(async (tx) => {
    const updatedPlace = await tx.place.update({
      where: { id: place.id },
      data: {
        status: "APPROVED",
        rejectionReason: null,
        approvedAt: new Date(),
        approvedById: adminId
      }
    });

    await createAdminActionLog(tx, {
      adminId,
      placeId: place.id,
      action: "APPROVE"
    });

    return updatedPlace;
  });
}

export async function rejectPlaceByAdmin(placeId, adminId, rejectionReason) {
  const place = await prisma.place.findUnique({
    where: { id: placeId }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return prisma.$transaction(async (tx) => {
    const updatedPlace = await tx.place.update({
      where: { id: place.id },
      data: {
        status: "REJECTED",
        rejectionReason,
        approvedAt: null,
        approvedById: adminId
      }
    });

    await createAdminActionLog(tx, {
      adminId,
      placeId: place.id,
      action: "REJECT",
      note: rejectionReason
    });

    return updatedPlace;
  });
}

export async function deactivatePlaceByAdmin(placeId, adminId) {
  const place = await prisma.place.findUnique({
    where: { id: placeId }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return prisma.$transaction(async (tx) => {
    const updatedPlace = await tx.place.update({
      where: { id: place.id },
      data: {
        isActive: false
      }
    });

    await createAdminActionLog(tx, {
      adminId,
      placeId: place.id,
      action: "DEACTIVATE"
    });

    return updatedPlace;
  });
}

export async function activatePlaceByAdmin(placeId, adminId) {
  const place = await prisma.place.findUnique({
    where: { id: placeId }
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return prisma.$transaction(async (tx) => {
    const updatedPlace = await tx.place.update({
      where: { id: place.id },
      data: {
        isActive: true,
        status: "PENDING",
        rejectionReason: null,
        approvedAt: null,
        approvedById: null
      }
    });

    await createAdminActionLog(tx, {
      adminId,
      placeId: place.id,
      action: "ACTIVATE"
    });

    return updatedPlace;
  });
}

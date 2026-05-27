import { prisma } from "../../config/prisma.js";
import { cloudinary } from "../../config/cloudinary.js";
import { createHttpError } from "../../lib/createHttpError.js";
import { buildUniqueSlug, slugify } from "./place.helpers.js";
import { toPlaceDetail, toPlaceListItem } from "./place.mappers.js";
import {
  adminPlaceInclude,
  buildApprovedPlacesOrderBy,
  buildApprovedPlacesWhere,
  placeCoverImageInclude,
  placeDetailInclude
} from "./place.queries.js";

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

async function findPlaceOrThrow(placeId, include) {
  const place = await prisma.place.findUnique({
    where: { id: placeId },
    ...(include ? { include } : {})
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return place;
}

function assertActorCanAccessPlace(place, actor) {
  const isAdmin = actor.role === "ADMIN";
  const isOwner = place.createdById === actor.sub;

  if (!isAdmin && !isOwner) {
    throw createHttpError(403, "Forbidden");
  }

  return { isAdmin, isOwner };
}

function normalizePlacePayload(payload = {}) {
  return {
    ...payload,
    ...(Object.prototype.hasOwnProperty.call(payload, "phoneNumber")
      ? { phoneNumber: payload.phoneNumber || null }
      : {})
  };
}

function buildPlaceImageCreateInput(images) {
  return images.map((image, index) => ({
    publicId: image.publicId,
    url: image.url,
    order: image.order ?? index
  }));
}

export async function listApprovedPlaces({ category, district, search, sort, page }) {
  const pageNumber = Number(page) > 0 ? Number(page) : 1;
  const pageSize = 12;
  const skip = (pageNumber - 1) * pageSize;
  const where = buildApprovedPlacesWhere({ category, district, search });
  const orderBy = buildApprovedPlacesOrderBy(sort);

  const [places, total] = await Promise.all([
    prisma.place.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: placeCoverImageInclude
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
    include: placeDetailInclude
  });

  if (!place) {
    throw createHttpError(404, "Place not found");
  }

  return toPlaceDetail(place);
}

export async function findPlaceByIdForActor(placeId, actor) {
  const place = await findPlaceOrThrow(placeId, placeDetailInclude);
  assertActorCanAccessPlace(place, actor);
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
        create: buildPlaceImageCreateInput(payload.images)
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
  const place = await findPlaceOrThrow(placeId, { images: true });
  const { isAdmin, isOwner } = assertActorCanAccessPlace(place, actor);

  const nextSlug = payload.name ? await generatePlaceSlug(payload.name, place.id) : place.slug;
  const nextPayload = normalizePlacePayload(payload);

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
              create: buildPlaceImageCreateInput(nextPayload.images)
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
      images: placeCoverImageInclude.images
    }
  });

  return toPlaceListItem(updatedPlace);
}

export async function updatePlaceVisibilityForOwner(placeId, ownerId, isActive) {
  const place = await findPlaceOrThrow(placeId, {
    images: placeCoverImageInclude.images
  });

  if (place.createdById !== ownerId) {
    throw createHttpError(403, "Forbidden");
  }

  if (place.status !== "APPROVED") {
    throw createHttpError(400, "Only approved places can change visibility");
  }

  if (isActive && place.hiddenByAdmin) {
    throw createHttpError(403, "This place was hidden by an admin and cannot be reactivated by the owner");
  }

  const updatedPlace = await prisma.place.update({
    where: { id: place.id },
    data: {
      isActive,
      hiddenByAdmin: false
    },
    include: placeCoverImageInclude
  });

  return toPlaceListItem(updatedPlace);
}

export async function resubmitPlaceForReview(placeId, actor) {
  const place = await findPlaceOrThrow(placeId);
  assertActorCanAccessPlace(place, actor);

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
      images: placeCoverImageInclude.images
    }
  });

  return toPlaceListItem(updatedPlace);
}

export async function listPlacesByOwner(userId) {
  const places = await prisma.place.findMany({
    where: { createdById: userId },
    orderBy: { createdAt: "desc" },
    include: placeCoverImageInclude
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
    include: adminPlaceInclude
  });
}

export async function listPlacesForAdmin() {
  return prisma.place.findMany({
    orderBy: { createdAt: "desc" },
    include: adminPlaceInclude
  });
}

export async function approvePlaceByAdmin(placeId, adminId) {
  const place = await findPlaceOrThrow(placeId);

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
  const place = await findPlaceOrThrow(placeId);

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
  const place = await findPlaceOrThrow(placeId);

  return prisma.$transaction(async (tx) => {
    const updatedPlace = await tx.place.update({
      where: { id: place.id },
      data: {
        isActive: false,
        hiddenByAdmin: true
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
  const place = await findPlaceOrThrow(placeId);

  return prisma.$transaction(async (tx) => {
    const updatedPlace = await tx.place.update({
      where: { id: place.id },
      data: {
        isActive: true,
        hiddenByAdmin: false,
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

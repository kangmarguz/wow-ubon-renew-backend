import { createApiResponse } from "../../lib/createApiResponse.js";
import { prisma } from "../../config/prisma.js";
import { findPlaceByIdForActor, listPlacesByOwner } from "../places/places.service.js";

export async function getMyPlaces(request, response) {
  const places = await listPlacesByOwner(request.user.sub);

  response.json(
    createApiResponse({
      places
    })
  );
}

export async function getMyReviews(request, response) {
  const reviews = await prisma.review.findMany({
    where: {
      userId: request.user.sub
    },
    orderBy: { createdAt: "desc" },
    include: {
      place: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    }
  });

  response.json(
    createApiResponse({
      reviews
    })
  );
}

export async function getMyPlaceById(request, response) {
  const place = await findPlaceByIdForActor(request.params.id, request.user);

  response.json(
    createApiResponse({
      place
    })
  );
}

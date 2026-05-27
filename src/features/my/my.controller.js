import { createApiResponse } from "../../lib/createApiResponse.js";
import { prisma } from "../../config/prisma.js";
import { findPlaceByIdForActor, listPlacesByOwner, updatePlaceVisibilityForOwner } from "../places/places.service.js";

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

export async function updateMyPlaceVisibility(request, response) {
  const place = await updatePlaceVisibilityForOwner(request.params.id, request.user.sub, request.validated.body.isActive);

  response.json(
    createApiResponse(
      {
        place
      },
      request.validated.body.isActive ? "Place visibility restored" : "Place hidden from public listing"
    )
  );
}

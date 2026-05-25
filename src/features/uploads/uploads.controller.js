import { createApiResponse } from "../../lib/createApiResponse.js";

export function uploadPlaceImages(_request, response) {
  response.status(201).json(
    createApiResponse(
      {
        images: []
      },
      "Cloudinary upload scaffold ready"
    )
  );
}

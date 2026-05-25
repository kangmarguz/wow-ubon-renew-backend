import { cloudinary } from "../../config/cloudinary.js";
import { env } from "../../config/env.js";
import { createApiResponse } from "../../lib/createApiResponse.js";
import { createHttpError } from "../../lib/createHttpError.js";

function uploadBufferToCloudinary(fileBuffer, originalName) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: env.CLOUDINARY_FOLDER || "wow-ubon-project",
        resource_type: "image",
        public_id: originalName?.split(".")[0]
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    uploadStream.end(fileBuffer);
  });
}

export async function uploadPlaceImages(request, response) {
  if (!request.files || request.files.length === 0) {
    throw createHttpError(400, "Please upload at least one image");
  }

  const uploadedImages = await Promise.all(
    request.files.map(async (file, index) => {
      const result = await uploadBufferToCloudinary(file.buffer, file.originalname);

      return {
        publicId: result.public_id,
        url: result.secure_url,
        order: index
      };
    })
  );

  response.status(201).json(
    createApiResponse(
      {
        images: uploadedImages
      },
      "Images uploaded successfully"
    )
  );
}

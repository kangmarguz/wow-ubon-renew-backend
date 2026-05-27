export function toPlaceListItem(place) {
  return {
    id: place.id,
    name: place.name,
    slug: place.slug,
    isActive: place.isActive,
    hiddenByAdmin: place.hiddenByAdmin,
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

export function toPlaceDetail(place) {
  return {
    id: place.id,
    name: place.name,
    slug: place.slug,
    isActive: place.isActive,
    hiddenByAdmin: place.hiddenByAdmin,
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

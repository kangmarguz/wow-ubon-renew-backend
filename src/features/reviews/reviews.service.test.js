import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = {
  place: {
    findFirst: vi.fn(),
    update: vi.fn()
  },
  review: {
    aggregate: vi.fn(),
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn()
  }
};

vi.mock("../../config/prisma.js", () => ({
  prisma: prismaMock
}));

const { createReviewForUser } = await import("./reviews.service.js");

describe("reviews.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.review.aggregate.mockResolvedValue({
      _avg: { rating: 4 },
      _count: { id: 1 }
    });
    prismaMock.place.update.mockResolvedValue({});
  });

  it("blocks reviewing your own place", async () => {
    prismaMock.place.findFirst.mockResolvedValue({
      id: "place-1",
      createdById: "user-1"
    });

    await expect(
      createReviewForUser("place-1", "user-1", {
        rating: 5,
        content: "ดีมาก"
      })
    ).rejects.toMatchObject({
      statusCode: 403,
      message: "You cannot review your own place"
    });
  });

  it("blocks duplicate reviews from the same user", async () => {
    prismaMock.place.findFirst.mockResolvedValue({
      id: "place-1",
      createdById: "owner-1"
    });
    prismaMock.review.findUnique.mockResolvedValue({
      id: "review-1"
    });

    await expect(
      createReviewForUser("place-1", "user-1", {
        rating: 4,
        content: "อีกรอบ"
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      message: "You have already reviewed this place"
    });
  });

  it("creates a review and recalculates place rating", async () => {
    prismaMock.place.findFirst.mockResolvedValue({
      id: "place-1",
      createdById: "owner-1"
    });
    prismaMock.review.findUnique.mockResolvedValue(null);
    prismaMock.review.create.mockResolvedValue({
      id: "review-1",
      placeId: "place-1",
      rating: 5,
      content: "ชอบมาก",
      user: {
        id: "user-1",
        name: "Tester"
      }
    });

    const result = await createReviewForUser("place-1", "user-1", {
      rating: 5,
      content: "ชอบมาก"
    });

    expect(prismaMock.review.create).toHaveBeenCalledWith({
      data: {
        placeId: "place-1",
        userId: "user-1",
        rating: 5,
        content: "ชอบมาก"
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
    expect(prismaMock.place.update).toHaveBeenCalledWith({
      where: { id: "place-1" },
      data: {
        averageRating: 4,
        reviewCount: 1
      }
    });
    expect(result.id).toBe("review-1");
  });
});

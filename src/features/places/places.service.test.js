import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = {
  place: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn()
  },
  review: {
    aggregate: vi.fn()
  },
  adminActionLog: {
    create: vi.fn()
  },
  $transaction: vi.fn()
};

const cloudinaryMock = {
  uploader: {
    destroy: vi.fn()
  }
};

vi.mock("../../config/prisma.js", () => ({
  prisma: prismaMock
}));

vi.mock("../../config/cloudinary.js", () => ({
  cloudinary: cloudinaryMock
}));

const {
  activatePlaceByAdmin,
  approvePlaceByAdmin,
  createPlaceForUser,
  deactivatePlaceByAdmin,
  rejectPlaceByAdmin,
  updatePlaceVisibilityForOwner,
  updatePlaceForActor
} = await import("./places.service.js");

describe("places.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(async (callback) =>
      callback({
        place: {
          update: prismaMock.place.update
        },
        adminActionLog: {
          create: prismaMock.adminActionLog.create
        }
      })
    );
  });

  it("creates a place with uploaded images", async () => {
    prismaMock.place.findUnique.mockResolvedValue(null);
    prismaMock.place.create.mockResolvedValue({
      id: "place-1",
      name: "ริมมูลคาเฟ่",
      slug: "rimmoon-cafe",
      isActive: true,
      category: "RESTAURANT",
      phoneNumber: null,
      district: "เมืองอุบลราชธานี",
      province: "Ubon Ratchathani",
      averageRating: 0,
      reviewCount: 0,
      status: "PENDING",
      rejectionReason: null,
      latitude: 15.24,
      longitude: 104.84,
      createdAt: new Date("2026-05-26T00:00:00.000Z"),
      updatedAt: new Date("2026-05-26T00:00:00.000Z"),
      images: [{ url: "https://example.com/cover.jpg" }]
    });

    const result = await createPlaceForUser("user-1", {
      name: "ริมมูลคาเฟ่",
      category: "RESTAURANT",
      description: "คาเฟ่บรรยากาศดีริมแม่น้ำมูล",
      address: "123 ถนนตัวอย่าง",
      district: "เมืองอุบลราชธานี",
      latitude: 15.24,
      longitude: 104.84,
      images: [
        {
          publicId: "img-1",
          url: "https://example.com/cover.jpg",
          order: 0
        }
      ]
    });

    expect(prismaMock.place.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          createdById: "user-1",
          images: {
            create: [
              {
                publicId: "img-1",
                url: "https://example.com/cover.jpg",
                order: 0
              }
            ]
          }
        })
      })
    );
    expect(result.slug).toBe("rimmoon-cafe");
    expect(result.coverImage).toBe("https://example.com/cover.jpg");
  });

  it("removes dropped Cloudinary images when owner updates a place", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1",
      slug: "old-slug",
      status: "REJECTED",
      createdById: "user-1",
      images: [
        { publicId: "keep-id" },
        { publicId: "remove-id" }
      ]
    });
    cloudinaryMock.uploader.destroy.mockResolvedValue({ result: "ok" });
    prismaMock.place.update.mockResolvedValue({
      id: "place-1",
      name: "สถานที่เดิม",
      slug: "old-slug",
      isActive: true,
      category: "RESTAURANT",
      phoneNumber: null,
      district: "เมืองอุบลราชธานี",
      province: "Ubon Ratchathani",
      averageRating: 0,
      reviewCount: 0,
      status: "PENDING",
      rejectionReason: null,
      latitude: 15.24,
      longitude: 104.84,
      createdAt: new Date("2026-05-26T00:00:00.000Z"),
      updatedAt: new Date("2026-05-26T01:00:00.000Z"),
      images: [{ url: "https://example.com/keep.jpg" }]
    });

    await updatePlaceForActor(
      "place-1",
      { sub: "user-1", role: "USER" },
      {
        name: "สถานที่เดิม",
        images: [
          {
            publicId: "keep-id",
            url: "https://example.com/keep.jpg",
            order: 0
          },
          {
            publicId: "new-id",
            url: "https://example.com/new.jpg",
            order: 1
          }
        ]
      }
    );

    expect(cloudinaryMock.uploader.destroy).toHaveBeenCalledTimes(1);
    expect(cloudinaryMock.uploader.destroy).toHaveBeenCalledWith("remove-id", {
      resource_type: "image"
    });
    expect(prismaMock.place.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "PENDING",
          images: {
            deleteMany: {},
            create: [
              {
                publicId: "keep-id",
                url: "https://example.com/keep.jpg",
                order: 0
              },
              {
                publicId: "new-id",
                url: "https://example.com/new.jpg",
                order: 1
              }
            ]
          }
        })
      })
    );
  });

  it("blocks owners from editing approved places", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1",
      slug: "old-slug",
      status: "APPROVED",
      createdById: "user-1",
      images: []
    });

    await expect(
      updatePlaceForActor(
        "place-1",
        { sub: "user-1", role: "USER" },
        {
          name: "สถานที่ใหม่"
        }
      )
    ).rejects.toMatchObject({
      statusCode: 403,
      message: "You can only edit your own place while it is pending or rejected"
    });
  });

  it("allows owners to hide approved places from the public listing", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1",
      slug: "old-slug",
      name: "สถานที่เดิม",
      status: "APPROVED",
      isActive: true,
      category: "RESTAURANT",
      phoneNumber: null,
      district: "เมืองอุบลราชธานี",
      province: "Ubon Ratchathani",
      averageRating: 4.6,
      reviewCount: 12,
      latitude: 15.24,
      longitude: 104.84,
      createdById: "user-1",
      createdAt: new Date("2026-05-26T00:00:00.000Z"),
      updatedAt: new Date("2026-05-26T01:00:00.000Z"),
      images: [{ url: "https://example.com/cover.jpg", order: 0 }]
    });
    prismaMock.place.update.mockResolvedValue({
      id: "place-1",
      slug: "old-slug",
      name: "สถานที่เดิม",
      status: "APPROVED",
      isActive: false,
      category: "RESTAURANT",
      phoneNumber: null,
      district: "เมืองอุบลราชธานี",
      province: "Ubon Ratchathani",
      averageRating: 4.6,
      reviewCount: 12,
      latitude: 15.24,
      longitude: 104.84,
      createdById: "user-1",
      createdAt: new Date("2026-05-26T00:00:00.000Z"),
      updatedAt: new Date("2026-05-26T01:00:00.000Z"),
      images: [{ url: "https://example.com/cover.jpg", order: 0 }]
    });

    const result = await updatePlaceVisibilityForOwner("place-1", "user-1", false);

    expect(prismaMock.place.update).toHaveBeenCalledWith({
      where: { id: "place-1" },
      data: {
        isActive: false
      },
      include: expect.any(Object)
    });
    expect(result.isActive).toBe(false);
  });

  it("blocks visibility changes for non-approved places", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1",
      slug: "old-slug",
      status: "PENDING",
      isActive: true,
      createdById: "user-1",
      images: []
    });

    await expect(updatePlaceVisibilityForOwner("place-1", "user-1", false)).rejects.toMatchObject({
      statusCode: 400,
      message: "Only approved places can change visibility"
    });
  });

  it("writes an audit log when approving a place", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1"
    });
    prismaMock.place.update.mockResolvedValue({
      id: "place-1",
      status: "APPROVED"
    });

    await approvePlaceByAdmin("place-1", "admin-1");

    expect(prismaMock.adminActionLog.create).toHaveBeenCalledWith({
      data: {
        adminId: "admin-1",
        placeId: "place-1",
        action: "APPROVE",
        note: null
      }
    });
  });

  it("writes an audit log with reason when rejecting a place", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1"
    });
    prismaMock.place.update.mockResolvedValue({
      id: "place-1",
      status: "REJECTED"
    });

    await rejectPlaceByAdmin("place-1", "admin-1", "ข้อมูลยังไม่ครบ");

    expect(prismaMock.adminActionLog.create).toHaveBeenCalledWith({
      data: {
        adminId: "admin-1",
        placeId: "place-1",
        action: "REJECT",
        note: "ข้อมูลยังไม่ครบ"
      }
    });
  });

  it("writes an audit log when deactivating a place", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1"
    });
    prismaMock.place.update.mockResolvedValue({
      id: "place-1",
      isActive: false
    });

    await deactivatePlaceByAdmin("place-1", "admin-1");

    expect(prismaMock.place.update).toHaveBeenCalledWith({
      where: { id: "place-1" },
      data: {
        isActive: false
      }
    });
    expect(prismaMock.adminActionLog.create).toHaveBeenCalledWith({
      data: {
        adminId: "admin-1",
        placeId: "place-1",
        action: "DEACTIVATE",
        note: null
      }
    });
  });

  it("reactivates a place back to pending and writes an audit log", async () => {
    prismaMock.place.findUnique.mockResolvedValue({
      id: "place-1"
    });
    prismaMock.place.update.mockResolvedValue({
      id: "place-1",
      isActive: true,
      status: "PENDING"
    });

    await activatePlaceByAdmin("place-1", "admin-1");

    expect(prismaMock.place.update).toHaveBeenCalledWith({
      where: { id: "place-1" },
      data: {
        isActive: true,
        status: "PENDING",
        rejectionReason: null,
        approvedAt: null,
        approvedById: null
      }
    });
    expect(prismaMock.adminActionLog.create).toHaveBeenCalledWith({
      data: {
        adminId: "admin-1",
        placeId: "place-1",
        action: "ACTIVATE",
        note: null
      }
    });
  });
});

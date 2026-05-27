import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = {
  place: {
    count: vi.fn(),
    findMany: vi.fn()
  },
  review: {
    count: vi.fn(),
    findMany: vi.fn()
  },
  user: {
    count: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn()
  },
  passwordResetRequest: {
    count: vi.fn(),
    findMany: vi.fn()
  }
};

vi.mock("../../config/prisma.js", () => ({
  prisma: prismaMock
}));

const {
  getDashboardSummaryData,
  listPasswordResetRequestsForAdmin,
  updateUserRoleByAdmin
} = await import("./admin.service.js");

describe("admin.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns dashboard summary data including password reset queue metrics", async () => {
    prismaMock.place.count.mockResolvedValueOnce(3).mockResolvedValueOnce(12).mockResolvedValueOnce(4);
    prismaMock.review.count.mockResolvedValueOnce(20).mockResolvedValueOnce(2);
    prismaMock.user.count.mockResolvedValueOnce(45).mockResolvedValueOnce(2);
    prismaMock.passwordResetRequest.count.mockResolvedValueOnce(5);
    prismaMock.place.findMany.mockResolvedValue([{ id: "place-1", name: "ริมมูลคาเฟ่" }]);
    prismaMock.review.findMany.mockResolvedValue([{ id: "review-1", rating: 5 }]);
    prismaMock.passwordResetRequest.findMany.mockResolvedValue([{ id: "reset-1", status: "PENDING" }]);

    const result = await getDashboardSummaryData();

    expect(result.pendingPlaces).toBe(3);
    expect(result.pendingPasswordResetRequests).toBe(5);
    expect(result.recentPasswordResetRequests).toEqual([{ id: "reset-1", status: "PENDING" }]);
    expect(prismaMock.passwordResetRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: "PENDING"
        },
        take: 5
      })
    );
  });

  it("lists password reset requests for admin ordered by newest request first", async () => {
    prismaMock.passwordResetRequest.findMany.mockResolvedValue([{ id: "reset-1" }]);

    const result = await listPasswordResetRequestsForAdmin();

    expect(prismaMock.passwordResetRequest.findMany).toHaveBeenCalledWith({
      orderBy: [{ requestedAt: "desc" }],
      select: expect.any(Object)
    });
    expect(result).toEqual([{ id: "reset-1" }]);
  });

  it("updates user roles using the admin projection", async () => {
    prismaMock.user.update.mockResolvedValue({
      id: "user-1",
      role: "ADMIN"
    });

    const result = await updateUserRoleByAdmin("user-1", "ADMIN");

    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { role: "ADMIN" },
      select: expect.any(Object)
    });
    expect(result.role).toBe("ADMIN");
  });
});

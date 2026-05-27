import { prisma } from "../../config/prisma.js";

const pendingPlaceWhere = {
  status: "PENDING",
  isActive: true
};

const approvedPlaceWhere = {
  status: "APPROVED",
  isActive: true
};

const recentPendingPlaceSelect = {
  id: true,
  name: true,
  slug: true,
  category: true,
  district: true,
  createdAt: true,
  createdBy: {
    select: {
      name: true
    }
  }
};

const recentReviewSelect = {
  id: true,
  rating: true,
  content: true,
  status: true,
  createdAt: true,
  user: {
    select: {
      name: true
    }
  },
  place: {
    select: {
      name: true,
      slug: true
    }
  }
};

const recentPasswordResetRequestSelect = {
  id: true,
  status: true,
  requestedAt: true,
  rejectReason: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true
    }
  }
};

const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  phoneNumber: true,
  mustChangePassword: true,
  role: true,
  createdAt: true
};

const adminUserUpdateSelect = {
  id: true,
  name: true,
  email: true,
  phoneNumber: true,
  mustChangePassword: true,
  role: true
};

const passwordResetRequestSelect = {
  id: true,
  emailSnapshot: true,
  phoneNumberSnapshot: true,
  status: true,
  rejectReason: true,
  requestedAt: true,
  resolvedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true
    }
  },
  admin: {
    select: {
      id: true,
      name: true,
      email: true
    }
  }
};

export async function getDashboardSummaryData() {
  const [
    pendingPlaces,
    approvedPlaces,
    inactivePlaces,
    visibleReviews,
    hiddenReviews,
    totalUsers,
    adminUsers,
    pendingPasswordResetRequests,
    recentPendingPlaces,
    recentReviews,
    recentPasswordResetRequests
  ] = await Promise.all([
    prisma.place.count({ where: pendingPlaceWhere }),
    prisma.place.count({ where: approvedPlaceWhere }),
    prisma.place.count({
      where: {
        isActive: false
      }
    }),
    prisma.review.count({
      where: {
        status: "VISIBLE"
      }
    }),
    prisma.review.count({
      where: {
        status: "HIDDEN"
      }
    }),
    prisma.user.count(),
    prisma.user.count({
      where: {
        role: "ADMIN"
      }
    }),
    prisma.passwordResetRequest.count({
      where: {
        status: "PENDING"
      }
    }),
    prisma.place.findMany({
      where: pendingPlaceWhere,
      orderBy: {
        createdAt: "desc"
      },
      take: 5,
      select: recentPendingPlaceSelect
    }),
    prisma.review.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 5,
      select: recentReviewSelect
    }),
    prisma.passwordResetRequest.findMany({
      where: {
        status: "PENDING"
      },
      orderBy: {
        requestedAt: "desc"
      },
      take: 5,
      select: recentPasswordResetRequestSelect
    })
  ]);

  return {
    pendingPlaces,
    approvedPlaces,
    inactivePlaces,
    visibleReviews,
    hiddenReviews,
    totalUsers,
    adminUsers,
    pendingPasswordResetRequests,
    recentPendingPlaces,
    recentReviews,
    recentPasswordResetRequests
  };
}

export function listUsersForAdmin() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: adminUserSelect
  });
}

export function updateUserRoleByAdmin(userId, role) {
  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: adminUserUpdateSelect
  });
}

export function listPasswordResetRequestsForAdmin() {
  return prisma.passwordResetRequest.findMany({
    orderBy: [{ requestedAt: "desc" }],
    select: passwordResetRequestSelect
  });
}

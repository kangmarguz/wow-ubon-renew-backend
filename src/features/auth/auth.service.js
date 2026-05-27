import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { createHttpError } from "../../lib/createHttpError.js";

const DEFAULT_RESET_PASSWORD = "12345678";

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function toAuthUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    mustChangePassword: user.mustChangePassword
  };
}

async function assertPhoneNumberAvailable(phoneNumber, excludedUserId = null) {
  const existingUser = await prisma.user.findUnique({
    where: { phoneNumber }
  });

  if (existingUser && existingUser.id !== excludedUserId) {
    throw createHttpError(409, "Phone number is already in use");
  }
}

export async function registerUser({ name, email, phoneNumber, password }) {
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw createHttpError(409, "Email is already in use");
  }

  await assertPhoneNumberAvailable(phoneNumber);

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phoneNumber,
      passwordHash
    }
  });

  const authUser = toAuthUser(user);

  return {
    token: signToken(authUser),
    user: authUser
  };
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw createHttpError(401, "Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw createHttpError(401, "Invalid email or password");
  }

  const authUser = toAuthUser(user);

  return {
    token: signToken(authUser),
    user: authUser
  };
}

export async function getAuthenticatedUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw createHttpError(404, "User not found");
  }

  return toAuthUser(user);
}

export async function updateAuthenticatedUserProfile(userId, { name, phoneNumber }) {
  await assertPhoneNumberAvailable(phoneNumber, userId);

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      phoneNumber
    }
  });

  return toAuthUser(user);
}

export async function updateAuthenticatedUserPassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw createHttpError(404, "User not found");
  }

  const passwordMatches = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!passwordMatches) {
    throw createHttpError(400, "Current password is incorrect");
  }

  const nextPasswordMatchesCurrent = await bcrypt.compare(newPassword, user.passwordHash);

  if (nextPasswordMatchesCurrent) {
    throw createHttpError(400, "New password must be different from current password");
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      mustChangePassword: false
    }
  });

  const refreshedUser = await prisma.user.findUnique({
    where: { id: userId }
  });

  return toAuthUser(refreshedUser);
}

export async function completeAuthenticatedUserPasswordReset(userId, { newPassword }) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw createHttpError(404, "User not found");
  }

  if (!user.mustChangePassword) {
    throw createHttpError(400, "Password reset completion is not required for this account");
  }

  const nextPasswordMatchesCurrent = await bcrypt.compare(newPassword, user.passwordHash);

  if (nextPasswordMatchesCurrent) {
    throw createHttpError(400, "New password must be different from current password");
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      mustChangePassword: false
    }
  });

  const refreshedUser = await prisma.user.findUnique({
    where: { id: userId }
  });

  return toAuthUser(refreshedUser);
}

export async function createPasswordResetRequest({ email, phoneNumber }) {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user || user.phoneNumber !== phoneNumber) {
    throw createHttpError(400, "ไม่พบข้อมูลผู้ใช้ที่ตรงกับข้อมูลที่กรอก");
  }

  const existingPendingRequest = await prisma.passwordResetRequest.findFirst({
    where: {
      userId: user.id,
      status: "PENDING"
    }
  });

  if (existingPendingRequest) {
    throw createHttpError(409, "มีคำขอรีเซ็ตรหัสผ่านค้างอยู่แล้ว");
  }

  return prisma.passwordResetRequest.create({
    data: {
      userId: user.id,
      emailSnapshot: email,
      phoneNumberSnapshot: phoneNumber
    }
  });
}

export async function approvePasswordResetRequest(requestId, adminId) {
  return prisma.$transaction(async (transaction) => {
    const passwordResetRequest = await transaction.passwordResetRequest.findUnique({
      where: { id: requestId }
    });

    if (!passwordResetRequest) {
      throw createHttpError(404, "Password reset request not found");
    }

    if (passwordResetRequest.status !== "PENDING") {
      throw createHttpError(400, "Password reset request is no longer pending");
    }

    const passwordHash = await bcrypt.hash(DEFAULT_RESET_PASSWORD, 10);

    await transaction.user.update({
      where: { id: passwordResetRequest.userId },
      data: {
        passwordHash,
        mustChangePassword: true,
        lastPasswordResetAt: new Date()
      }
    });

    return transaction.passwordResetRequest.update({
      where: { id: requestId },
      data: {
        status: "APPROVED",
        adminId,
        resolvedAt: new Date(),
        rejectReason: null
      },
      include: {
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
      }
    });
  });
}

export async function rejectPasswordResetRequest(requestId, adminId, rejectReason) {
  return prisma.$transaction(async (transaction) => {
    const passwordResetRequest = await transaction.passwordResetRequest.findUnique({
      where: { id: requestId }
    });

    if (!passwordResetRequest) {
      throw createHttpError(404, "Password reset request not found");
    }

    if (passwordResetRequest.status !== "PENDING") {
      throw createHttpError(400, "Password reset request is no longer pending");
    }

    return transaction.passwordResetRequest.update({
      where: { id: requestId },
      data: {
        status: "REJECTED",
        adminId,
        resolvedAt: new Date(),
        rejectReason: rejectReason || null
      },
      include: {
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
      }
    });
  });
}

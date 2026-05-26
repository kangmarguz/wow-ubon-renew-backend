import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { createHttpError } from "../../lib/createHttpError.js";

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
    role: user.role
  };
}

export async function registerUser({ name, email, password }) {
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw createHttpError(409, "Email is already in use");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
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

export async function updateAuthenticatedUserProfile(userId, { name }) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { name }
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
    data: { passwordHash }
  });
}

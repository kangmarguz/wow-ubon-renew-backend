import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn()
  },
  passwordResetRequest: {
    findFirst: vi.fn(),
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn()
  },
  $transaction: vi.fn()
};

const bcryptMock = {
  hash: vi.fn(),
  compare: vi.fn()
};

const jwtMock = {
  sign: vi.fn()
};

vi.mock("../../config/prisma.js", () => ({
  prisma: prismaMock
}));

vi.mock("bcrypt", () => ({
  default: bcryptMock
}));

vi.mock("jsonwebtoken", () => ({
  default: jwtMock
}));

const {
  approvePasswordResetRequest,
  completeAuthenticatedUserPasswordReset,
  createPasswordResetRequest,
  loginUser
} = await import("./auth.service.js");

describe("auth.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    jwtMock.sign.mockReturnValue("signed-token");
    prismaMock.$transaction.mockImplementation(async (callback) =>
      callback({
        user: {
          update: prismaMock.user.update
        },
        passwordResetRequest: {
          findUnique: prismaMock.passwordResetRequest.findUnique,
          update: prismaMock.passwordResetRequest.update
        }
      })
    );
  });

  it("returns mustChangePassword in login payload", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Tester",
      email: "tester@example.com",
      phoneNumber: "0812345678",
      role: "USER",
      mustChangePassword: true,
      passwordHash: "hashed-password"
    });
    bcryptMock.compare.mockResolvedValue(true);

    const result = await loginUser({
      email: "tester@example.com",
      password: "12345678"
    });

    expect(result.user.mustChangePassword).toBe(true);
    expect(result.token).toBe("signed-token");
  });

  it("creates a password reset request when email and phone number match", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "tester@example.com",
      phoneNumber: "0812345678"
    });
    prismaMock.passwordResetRequest.findFirst.mockResolvedValue(null);
    prismaMock.passwordResetRequest.create.mockResolvedValue({
      id: "reset-1",
      status: "PENDING"
    });

    await createPasswordResetRequest({
      email: "tester@example.com",
      phoneNumber: "0812345678"
    });

    expect(prismaMock.passwordResetRequest.create).toHaveBeenCalledWith({
      data: {
        userId: "user-1",
        emailSnapshot: "tester@example.com",
        phoneNumberSnapshot: "0812345678"
      }
    });
  });

  it("blocks duplicate pending password reset requests", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "tester@example.com",
      phoneNumber: "0812345678"
    });
    prismaMock.passwordResetRequest.findFirst.mockResolvedValue({
      id: "reset-1",
      status: "PENDING"
    });

    await expect(
      createPasswordResetRequest({
        email: "tester@example.com",
        phoneNumber: "0812345678"
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      message: "มีคำขอรีเซ็ตรหัสผ่านค้างอยู่แล้ว"
    });
  });

  it("approves a password reset request and marks the user to change password", async () => {
    prismaMock.passwordResetRequest.findUnique.mockResolvedValue({
      id: "reset-1",
      userId: "user-1",
      status: "PENDING"
    });
    bcryptMock.hash.mockResolvedValue("hashed-default-reset");
    prismaMock.user.update.mockResolvedValue({});
    prismaMock.passwordResetRequest.update.mockResolvedValue({
      id: "reset-1",
      status: "APPROVED",
      user: {
        id: "user-1",
        name: "Tester",
        email: "tester@example.com",
        phoneNumber: "0812345678"
      },
      admin: {
        id: "admin-1",
        name: "Admin",
        email: "admin@example.com"
      }
    });

    await approvePasswordResetRequest("reset-1", "admin-1");

    expect(bcryptMock.hash).toHaveBeenCalledWith("12345678", 10);
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: expect.objectContaining({
        passwordHash: "hashed-default-reset",
        mustChangePassword: true
      })
    });
    expect(prismaMock.passwordResetRequest.update).toHaveBeenCalledWith({
      where: { id: "reset-1" },
      data: expect.objectContaining({
        status: "APPROVED",
        adminId: "admin-1",
        rejectReason: null
      }),
      include: expect.any(Object)
    });
  });

  it("completes a forced password reset without requiring the old password", async () => {
    prismaMock.user.findUnique
      .mockResolvedValueOnce({
        id: "user-1",
        email: "tester@example.com",
        phoneNumber: "0812345678",
        name: "Tester",
        role: "USER",
        mustChangePassword: true,
        passwordHash: "hashed-default-reset"
      })
      .mockResolvedValueOnce({
        id: "user-1",
        email: "tester@example.com",
        phoneNumber: "0812345678",
        name: "Tester",
        role: "USER",
        mustChangePassword: false,
        passwordHash: "hashed-new-password"
      });
    bcryptMock.compare.mockResolvedValue(false);
    bcryptMock.hash.mockResolvedValue("hashed-new-password");
    prismaMock.user.update.mockResolvedValue({});

    const result = await completeAuthenticatedUserPasswordReset("user-1", {
      newPassword: "new-secure-password"
    });

    expect(bcryptMock.compare).toHaveBeenCalledWith("new-secure-password", "hashed-default-reset");
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        passwordHash: "hashed-new-password",
        mustChangePassword: false
      }
    });
    expect(result.mustChangePassword).toBe(false);
  });

  it("blocks completing a password reset when the account is not flagged", async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-1",
      mustChangePassword: false,
      passwordHash: "hashed-password"
    });

    await expect(
      completeAuthenticatedUserPasswordReset("user-1", {
        newPassword: "new-secure-password"
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Password reset completion is not required for this account"
    });
  });
});

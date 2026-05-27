import { prisma } from "../config/prisma.js";
import { createHttpError } from "../lib/createHttpError.js";

export async function requirePasswordChangeResolved(request, _response, next) {
  const userId = request.user?.sub;

  if (!userId) {
    return next(createHttpError(401, "Unauthorized"));
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      mustChangePassword: true
    }
  });

  if (!user) {
    return next(createHttpError(401, "Unauthorized"));
  }

  if (user.mustChangePassword) {
    return next(createHttpError(403, "กรุณาเปลี่ยนรหัสผ่านใหม่ก่อนใช้งานส่วนอื่นของระบบ"));
  }

  return next();
}

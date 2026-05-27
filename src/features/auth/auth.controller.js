import { createApiResponse } from "../../lib/createApiResponse.js";
import {
  completeAuthenticatedUserPasswordReset,
  createPasswordResetRequest,
  getAuthenticatedUser,
  loginUser,
  registerUser,
  updateAuthenticatedUserPassword,
  updateAuthenticatedUserProfile
} from "./auth.service.js";

export async function register(request, response) {
  const authPayload = await registerUser(request.validated.body);

  response.status(201).json(
    createApiResponse(
      authPayload,
      "Register scaffold ready"
    )
  );
}

export async function login(request, response) {
  const authPayload = await loginUser(request.validated.body);

  response.json(
    createApiResponse(
      authPayload,
      "Login successful"
    )
  );
}

export async function getMe(request, response) {
  const user = await getAuthenticatedUser(request.user.sub);

  response.json(
    createApiResponse({
      user
    })
  );
}

export async function updateProfile(request, response) {
  const user = await updateAuthenticatedUserProfile(request.user.sub, request.validated.body);

  response.json(
    createApiResponse(
      {
        user
      },
      "Profile updated"
    )
  );
}

export async function updatePassword(request, response) {
  const user = await updateAuthenticatedUserPassword(request.user.sub, request.validated.body);

  response.json(
    createApiResponse(
      {
        user
      },
      "Password updated"
    )
  );
}

export async function requestPasswordReset(request, response) {
  await createPasswordResetRequest(request.validated.body);

  response.status(201).json(
    createApiResponse(
      {},
      "ส่งคำขอรีเซ็ตรหัสผ่านเรียบร้อยแล้ว"
    )
  );
}

export async function completePasswordReset(request, response) {
  const user = await completeAuthenticatedUserPasswordReset(request.user.sub, request.validated.body);

  response.json(
    createApiResponse(
      {
        user
      },
      "Password reset completed"
    )
  );
}

import { createApiResponse } from "../../lib/createApiResponse.js";
import { getAuthenticatedUser, loginUser, registerUser } from "./auth.service.js";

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

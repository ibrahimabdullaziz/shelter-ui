import type {
  ApiResponse,
  AuthResponse,
  AuthTokens,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  ResendVerificationResponse,
  ResetPasswordPayload,
  User,
  VerifyEmailPayload,
} from "../types/api";
import { useAuthStore } from "../store/authStore";
import client from "./client";

function storeAuth(response: AuthResponse): AuthTokens {
  const auth = response.data;
  useAuthStore.getState().setAuth(auth);
  return auth;
}

export async function login(payload: LoginPayload): Promise<AuthTokens> {
  const response = await client.post<AuthResponse>("/api/auth/login", payload);
  return storeAuth(response.data);
}

export async function register(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  const response = await client.post<RegisterResponse>(
    "/api/auth/register",
    payload,
  );
  return response.data;
}

export async function getCurrentUser(): Promise<User> {
  const response = await client.get<ApiResponse<User>>("/api/auth/me");
  return response.data.data;
}

export async function verifyEmail(payload: VerifyEmailPayload): Promise<User> {
  const response = await client.post<ApiResponse<User>>(
    "/api/auth/verify-email",
    payload,
  );
  return response.data.data;
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<null> {
  const response = await client.post<ApiResponse<null>>(
    "/api/auth/forgot-password",
    payload,
  );
  return response.data.data;
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<User> {
  const response = await client.post<ApiResponse<User>>(
    "/api/auth/reset-password",
    payload,
  );
  return response.data.data;
}

/** Revokes the refresh session on the server. */
export async function logout(refreshToken: string): Promise<void> {
  await client.post("/api/auth/logout", { token: refreshToken });
}

export async function resendVerification(
  email: string,
): Promise<ResendVerificationResponse> {
  const response = await client.post<ApiResponse<ResendVerificationResponse>>(
    "/api/auth/resend-verification",
    { email },
  );
  return response.data.data;
}

/** Upgrades the signed-in user to HOST. The role lives in the JWT, so new tokens are stored. */
export async function becomeHost(): Promise<AuthTokens> {
  const response = await client.post<AuthResponse>("/api/auth/become-host");
  return storeAuth(response.data);
}

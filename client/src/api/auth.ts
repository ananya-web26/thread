import axios from "axios";
import { api } from "./http";
import type { AuthUser } from "../types/auth";

interface AuthResponse {
  user: AuthUser;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await api.get<AuthResponse>("/auth/me");
    return response.data.user;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function register(email: string, password: string): Promise<AuthUser> {
  const response = await api.post<AuthResponse>("/auth/register", { email, password });
  return response.data.user;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const response = await api.post<AuthResponse>("/auth/login", { email, password });
  return response.data.user;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await api.patch("/auth/password", { currentPassword, newPassword });
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (
    axios.isAxiosError<{ message?: unknown }>(error) &&
    typeof error.response?.data?.message === "string"
  ) {
    return error.response.data.message;
  }
  return fallback;
}

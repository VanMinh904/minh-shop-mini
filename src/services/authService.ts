import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "../types/auth";

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  "http://localhost:4000/api";

const TOKEN_KEY = "minhshoe_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function getAuthHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function requestAuth<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Yêu cầu xác thực thất bại");
  }
  return data as T;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const data = await requestAuth<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setToken(data.token);
  return data;
}

export async function register(
  payload: RegisterPayload
): Promise<AuthResponse> {
  const data = await requestAuth<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setToken(data.token);
  return data;
}

export async function fetchMe(): Promise<AuthUser> {
  const data = await requestAuth<{ user: AuthUser } | AuthUser>("/auth/me", {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });
  return "user" in data ? data.user : data;
}

export function logout(): void {
  clearToken();
}
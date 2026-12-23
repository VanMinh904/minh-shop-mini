import axios from "axios";
import { getToken } from "./authService";

export const api = axios.create({
  baseURL:
    (import.meta.env.VITE_API_URL as string | undefined) ||
    "http://localhost:4000/api",
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers ?? {};
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data?.errors?.length) {
      return data.errors.map((e: { message: string }) => e.message).join("; ");
    }
    if (data?.message) return data.message;
    if (err.code === "ERR_NETWORK") {
      return "Không kết nối được máy chủ. Back-end đã chạy chưa?";
    }
    return err.message;
  }
  return "Đã có lỗi xảy ra";
}
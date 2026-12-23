import { api } from "./api";
import { getAuthHeaders } from "./authService";
import type { Order, OrderInput } from "../types/api";

function authHeaders(): Record<string, string> {
  return getAuthHeaders() as Record<string, string>;
}

export async function createOrder(input: OrderInput): Promise<Order> {
  const res = await api.post<Order>("/orders", input, {
    headers: authHeaders(),
  });
  return res.data;
}

export const submitOrder = createOrder;

export async function getOrderById(id: number): Promise<Order> {
  const res = await api.get<Order>(`/orders/${id}`, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function getMyOrders(): Promise<Order[]> {
  const res = await api.get<Order[] | { orders?: Order[]; data?: Order[] }>(
    "/orders",
    {
      headers: authHeaders(),
    }
  );
  if (Array.isArray(res.data)) return res.data;
  return res.data.orders || res.data.data || [];
}
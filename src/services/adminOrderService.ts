import { api } from "./api";
import { getAuthHeaders } from "./authService";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipping",
  "done",
  "cancelled",
] as const;

export type OrderStatusEnum = (typeof ORDER_STATUSES)[number];

export type AdminOrderRecord = {
  id: number;
  user_id?: number | null;
  userId?: number | null;
  customer_name?: string;
  customerName?: string;
  user_full_name?: string | null;
  user_email?: string | null;
  phone?: string;
  address?: string;
  status: OrderStatusEnum | string;
  total_amount?: number | string;
  totalAmount?: number | string;
  created_at?: string;
  createdAt?: string;
};

function authCfg() {
  return {
    headers: {
      ...(getAuthHeaders() as Record<string, string>),
    },
  };
}

export async function fetchAllOrdersAdmin(
  status?: string
): Promise<AdminOrderRecord[]> {
  const params =
    status && status !== "ALL" ? { params: { status }, ...authCfg() } : authCfg();
  const res = await api.get<
    AdminOrderRecord[] | { orders?: AdminOrderRecord[]; data?: AdminOrderRecord[] }
  >("/orders", params);

  const raw = res.data;
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.orders)) return raw.orders;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

export async function updateOrderStatusApi(
  orderId: number,
  status: OrderStatusEnum
): Promise<AdminOrderRecord | null> {
  const res = await api.patch<{
    order?: AdminOrderRecord;
    data?: AdminOrderRecord;
  }>(`/orders/${orderId}/status`, { status }, authCfg());

  return res.data?.order ?? res.data?.data ?? null;
}
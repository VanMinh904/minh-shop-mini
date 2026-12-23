import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getAuthHeaders } from "../services/authService";

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  "http://localhost:4000/api";

export interface OrderSummary {
  id: number;
  total_amount?: number | string;
  totalAmount?: number | string;
  totalPrice?: number | string;
  total_price?: number | string;
  status?: string;
  created_at?: string;
  createdAt?: string;
}

function parseMoney(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const cleaned = value.replace(/[^\d.-]/g, "");
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

function renderStatus(status?: string) {
  const key = (status || "pending").toLowerCase();
  const statusMap: Record<string, { label: string; className: string }> = {
    pending: { label: "Chờ xác nhận", className: "my-orders-badge--pending" },
    confirmed: { label: "Đã xác nhận", className: "my-orders-badge--info" },
    shipping: { label: "Đang giao", className: "my-orders-badge--info" },
    delivered: { label: "Đã giao", className: "my-orders-badge--success" },
    completed: { label: "Hoàn tất", className: "my-orders-badge--success" },
    cancelled: { label: "Đã hủy", className: "my-orders-badge--danger" },
  };
  const item = statusMap[key] || {
    label: status || "Đang xử lý",
    className: "my-orders-badge--pending",
  };
  return <span className={`my-orders-badge ${item.className}`}>{item.label}</span>;
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/orders/my`, {
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Không tải được danh sách đơn hàng");
        }
        const list = Array.isArray(data)
          ? data
          : data.orders || data.data || [];
        if (active) setOrders(list);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Đã xảy ra lỗi");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-state">Đang tải đơn hàng của bạn...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-state my-orders-state--error">
          Lỗi: {error}
        </div>
      </section>
    );
  }

  return (
    <section className="my-orders-page">
      <div className="my-orders-header">
        <div>
          <h2>Đơn hàng của tôi</h2>
          <p className="my-orders-subtitle">
            Danh sách các đơn hàng đã đặt trên MinhShoeStore
          </p>
        </div>
        <span className="my-orders-pill">{orders.length} đơn</span>
      </div>

      {orders.length === 0 ? (
        <div className="my-orders-empty">
          <p>Bạn chưa có đơn hàng nào.</p>
          <Link to="/products" className="my-orders-cta">
            Khám phá sản phẩm ngay
          </Link>
        </div>
      ) : (
        <div className="my-orders-card">
          <div className="my-orders-table-wrap">
            <table className="my-orders-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th>Ngày đặt</th>
                  <th className="my-orders-th-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const amount =
                    parseMoney(order.total_amount) ||
                    parseMoney(order.totalAmount) ||
                    parseMoney(order.total_price) ||
                    parseMoney(order.totalPrice);
                  const created = order.created_at ?? order.createdAt ?? "";

                  return (
                    <tr key={order.id}>
                      <td className="my-orders-id">#{order.id}</td>
                      <td>{renderStatus(order.status)}</td>
                      <td className="my-orders-amount">{formatVnd(amount)}</td>
                      <td className="my-orders-date">
                        {created
                          ? new Date(created).toLocaleString("vi-VN")
                          : "-"}
                      </td>
                      <td className="my-orders-td-right">
                        <Link
                          to={`/orders/${order.id}`}
                          className="my-orders-link"
                        >
                          Xem chi tiết
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
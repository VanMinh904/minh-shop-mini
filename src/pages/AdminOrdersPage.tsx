import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { api, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/format";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipping",
  "done",
  "cancelled",
] as const;

export type OrderStatusEnum = (typeof ORDER_STATUSES)[number];

export interface AdminOrderRecord {
  id: number;
  user_id?: number | null;
  userId?: number | null;
  customer_name?: string;
  customerName?: string;
  user_full_name?: string | null;
  user_email?: string | null;
  phone?: string;
  address?: string;
  status: string;
  total_amount?: number | string;
  totalAmount?: number | string;
  total?: number | string;
  total_price?: number | string;
  amount?: number | string;
  created_at?: string;
  createdAt?: string;
}

const STATUS_META: Record<
  OrderStatusEnum,
  { label: string; badgeClass: string }
> = {
  pending: { label: "Chờ xác nhận", badgeClass: "badge-pending" },
  confirmed: { label: "Đã xác nhận", badgeClass: "badge-info" },
  shipping: { label: "Đang giao", badgeClass: "badge-info" },
  done: { label: "Hoàn tất", badgeClass: "badge-success" },
  cancelled: { label: "Đã hủy", badgeClass: "badge-danger" },
};

function parseAmount(val: unknown): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^\d.-]/g, "");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function getOrderTotal(order: AdminOrderRecord): number {
  const raw =
    order.total_amount ??
    order.totalAmount ??
    order.total ??
    order.total_price ??
    order.amount ??
    0;
  return parseAmount(raw);
}

function normalizeEnumStatus(status: string): OrderStatusEnum {
  if ((ORDER_STATUSES as readonly string[]).includes(status)) {
    return status as OrderStatusEnum;
  }
  return "pending";
}

function getStatusLabel(status: string): string {
  const normalized = normalizeEnumStatus(status);
  return STATUS_META[normalized].label;
}

function extractOrders(payload: unknown): AdminOrderRecord[] {
  if (Array.isArray(payload)) return payload as AdminOrderRecord[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.orders)) return obj.orders as AdminOrderRecord[];
    if (Array.isArray(obj.data)) return obj.data as AdminOrderRecord[];
  }
  return [];
}

export default function AdminOrdersPage() {
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatusEnum>(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = async (filter: "ALL" | OrderStatusEnum = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/orders", {
        params: filter !== "ALL" ? { status: filter } : undefined,
      });
      setOrders(extractOrders(res.data));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !isAdmin) {
      setLoading(false);
      return;
    }
    loadOrders(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isAuthenticated, isAdmin, statusFilter]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) => {
      const name = (
        o.customer_name ||
        o.customerName ||
        o.user_full_name ||
        ""
      ).toLowerCase();
      const phone = (o.phone || "").toLowerCase();
      const email = (o.user_email || "").toLowerCase();
      return (
        String(o.id).includes(q) ||
        name.includes(q) ||
        phone.includes(q) ||
        email.includes(q)
      );
    });
  }, [orders, search]);

  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + getOrderTotal(o), 0);
  }, [orders]);

  const handleStatusChange = async (
    orderId: number,
    newStatus: OrderStatusEnum
  ) => {
    setError("");
    setNotice("");
    setUpdatingId(orderId);
    try {
      const res = await api.patch(`/orders/${orderId}/status`, {
        status: newStatus,
      });
      const dataObj =
        res.data && typeof res.data === "object"
          ? (res.data as Record<string, unknown>)
          : null;
      const updated = (dataObj?.order ?? dataObj?.data ?? null) as
        | Partial<AdminOrderRecord>
        | null;

      setOrders((prev) =>
        prev.map((item) =>
          item.id === orderId
            ? {
                ...item,
                ...(updated || {}),
                status: updated?.status ?? newStatus,
              }
            : item
        )
      );
      setNotice(
        `Đơn hàng #${orderId} đã chuyển sang trạng thái "${getStatusLabel(
          updated?.status ?? newStatus
        )}".`
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading) {
    return <p className="container status">Đang kiểm tra quyền truy cập...</p>;
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="container status">
        <p className="order-error">
          Bạn cần đăng nhập bằng tài khoản Admin để quản lý đơn hàng.
        </p>
        <Link to="/login" className="btn">
          Đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <h2>Quản trị đơn hàng (Admin)</h2>
          <p className="admin-subtitle">
            Xem toàn bộ đơn hàng và cập nhật trạng thái xử lý theo luồng hệ thống.
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn clear-btn"
            onClick={() => loadOrders(statusFilter)}
            disabled={loading}
          >
            Làm mới
          </button>
          <Link to="/admin" className="btn detail-btn">
            Quản lý sản phẩm
          </Link>
        </div>
      </div>

      {/* Thống kê */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-label">Số đơn hiển thị</span>
          <strong className="admin-stat-value">{filteredOrders.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Doanh thu (trừ đơn hủy)</span>
          <strong className="admin-stat-value" style={{ color: "#ea580c" }}>
            {formatPrice(totalRevenue)}
          </strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Chờ xác nhận</span>
          <strong className="admin-stat-value admin-stat-value--warn">
            {orders.filter((o) => o.status === "pending").length}
          </strong>
        </div>
      </div>

      {error && <div className="order-error">{error}</div>}
      {notice && <div className="toast-inline">{notice}</div>}

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <input
              type="search"
              className="admin-search-input"
              placeholder="Tìm theo mã đơn, tên khách, SĐT hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="admin-filter-group">
            <button
              type="button"
              className={`admin-filter-chip ${
                statusFilter === "ALL" ? "is-active" : ""
              }`}
              onClick={() => setStatusFilter("ALL")}
            >
              Tất cả
            </button>
            {ORDER_STATUSES.map((st: OrderStatusEnum) => (
              <button
                key={st}
                type="button"
                className={`admin-filter-chip ${
                  statusFilter === st ? "is-active" : ""
                }`}
                onClick={() => setStatusFilter(st)}
              >
                {STATUS_META[st].label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="status">Đang tải danh sách đơn hàng...</p>
        ) : filteredOrders.length === 0 ? (
          <p className="status">Không có đơn hàng nào phù hợp.</p>
        ) : (
          <div className="my-orders-table-wrap">
            <table className="my-orders-table admin-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái hiện tại</th>
                  <th>Đổi trạng thái</th>
                  <th>Ngày đặt</th>
                  <th className="my-orders-th-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const currentEnum = normalizeEnumStatus(order.status);
                  const meta = STATUS_META[currentEnum];
                  const customer =
                    order.customer_name ||
                    order.customerName ||
                    order.user_full_name ||
                    "Khách hàng";
                  const createdRaw = order.created_at ?? order.createdAt ?? "";
                  const totalVal = getOrderTotal(order);
                  const isBusy = updatingId === order.id;

                  return (
                    <tr key={order.id}>
                      <td className="my-orders-id">#{order.id}</td>

                      <td>
                        <div style={{ fontWeight: 600, color: "#0f172a" }}>
                          {customer}
                        </div>
                        <div style={{ fontSize: "0.82rem", color: "#64748b" }}>
                          {order.phone || order.user_email || ""}
                        </div>
                      </td>

                      <td className="my-orders-amount">
                        {formatPrice(totalVal)}
                      </td>

                      <td>
                        <span className={`order-badge ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>

                      <td>
                        <select
                          aria-label={`Đổi trạng thái đơn #${order.id}`}
                          className="admin-status-select"
                          value={currentEnum}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatusEnum
                            )
                          }
                        >
                          {ORDER_STATUSES.map((st: OrderStatusEnum) => (
                            <option key={st} value={st}>
                              {STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                        {isBusy && (
                          <span
                            style={{
                              marginLeft: 8,
                              fontSize: "0.8rem",
                              color: "#64748b",
                            }}
                          >
                            Đang lưu...
                          </span>
                        )}
                      </td>

                      <td className="order-date">
                        {createdRaw
                          ? new Date(createdRaw).toLocaleString("vi-VN")
                          : "—"}
                      </td>

                      <td className="my-orders-td-right">
                        <Link
                          to={`/orders/${order.id}`}
                          className="order-detail-btn"
                        >
                          Xem
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
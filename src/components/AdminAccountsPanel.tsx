import { useEffect, useState } from "react";
import { api, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

type AccountItem = {
  id: number | string;
  fullName?: string;
  full_name?: string;
  email: string;
  role: "customer" | "user" | "admin" | string;
  createdAt?: string;
  created_at?: string;
};

function normalizeAccounts(payload: unknown): AccountItem[] {
  if (Array.isArray(payload)) return payload as AccountItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.users)) return obj.users as AccountItem[];
    if (Array.isArray(obj.data)) return obj.data as AccountItem[];
  }
  return [];
}

export default function AdminAccountsPanel() {
  const { user: currentUser } = useAuth();
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "customer">("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchAccounts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/users");
      setAccounts(normalizeAccounts(res.data));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleToggleRole = async (acc: AccountItem) => {
    const nextRole = acc.role === "admin" ? "customer" : "admin";
    setBusyId(acc.id);
    setError("");
    setNotice("");
    try {
      await api.patch(`/users/${acc.id}`, { role: nextRole });
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === acc.id ? { ...item, role: nextRole } : item
        )
      );
      setNotice(`Đã cập nhật quyền của ${acc.email} thành "${nextRole}".`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "customer"
        ? acc.role === "customer" || acc.role === "user"
        : acc.role === roleFilter);
    const q = search.trim().toLowerCase();
    if (!q) return matchesRole;
    const name = (acc.fullName || acc.full_name || "").toLowerCase();
    const email = (acc.email || "").toLowerCase();
    return matchesRole && (name.includes(q) || email.includes(q));
  });

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h3>Danh sách tài khoản</h3>

        <div className="admin-toolbar">
          <input
            type="text"
            className="admin-search-input"
            placeholder="Tìm theo tên hoặc email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="admin-select"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "all" | "admin" | "customer")
            }
          >
            <option value="all">Tất cả quyền</option>
            <option value="admin">Admin</option>
            <option value="customer">Customer</option>
          </select>
          <button
            type="button"
            className="btn clear-btn"
            onClick={fetchAccounts}
            disabled={loading}
          >
            Tải lại
          </button>
        </div>
      </div>

      {error && <div className="order-error">{error}</div>}
      {notice && <div className="toast-inline">{notice}</div>}

      {loading ? (
        <p className="status">Đang tải danh sách tài khoản...</p>
      ) : filteredAccounts.length === 0 ? (
        <p className="status">Không có tài khoản phù hợp.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Quyền</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((acc) => {
                const isSelf =
                  currentUser && String(currentUser.id) === String(acc.id);
                const name = acc.fullName || acc.full_name || "—";
                const isAdmin = acc.role === "admin";

                return (
                  <tr key={acc.id}>
                    <td>{acc.id}</td>
                    <td>{name}</td>
                    <td>{acc.email}</td>
                    <td>
                      <span
                        className={`role-badge ${
                          isAdmin ? "role-badge--admin" : "role-badge--customer"
                        }`}
                      >
                        {acc.role}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-action-btn"
                        disabled={busyId === acc.id || Boolean(isSelf)}
                        onClick={() => handleToggleRole(acc)}
                      >
                        {isAdmin ? "Hạ quyền Customer" : "Nâng quyền Admin"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import ChangePasswordForm from "../components/ChangePasswordForm";
import AdminAccountsPanel from "../components/AdminAccountsPanel";

type AuthUser = {
  id?: number | string;
  fullName?: string;
  full_name?: string;
  email?: string;
  role?: string;
};

export default function AccountPage() {
  const { user, isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return <p className="container status">Đang tải thông tin tài khoản...</p>;
  }

  if (!isAuthenticated) {
    return (
      <div className="container status">
        <p className="order-error">
          Bạn cần đăng nhập để truy cập trang tài khoản.
        </p>
        <Link to="/login" className="btn">
          Đăng nhập
        </Link>
      </div>
    );
  }

  const currentUser = (user ?? null) as AuthUser | null;
  const displayName =
    currentUser?.fullName || currentUser?.full_name || "Người dùng";
  const email = currentUser?.email || "";
  const isAdminUser = Boolean(isAdmin || currentUser?.role === "admin");
  const roleLabel = isAdminUser ? "Quản trị viên" : "Khách hàng";

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <h2>{isAdminUser ? "Quản lý tài khoản" : "Tài khoản của tôi"}</h2>
          <p className="admin-subtitle">
            {displayName}
            {email ? ` • ${email}` : ""} • {roleLabel}
          </p>
        </div>

        <div className="admin-header-actions">
          <Link to="/orders" className="btn clear-btn">
            Đơn hàng của tôi
          </Link>
          {isAdminUser && (
            <>
              <Link to="/admin" className="btn clear-btn">
                Quản trị sản phẩm
              </Link>
              <Link to="/admin/orders" className="btn clear-btn">
                Quản lý đơn hàng
              </Link>
            </>
          )}
        </div>
      </div>

      {isAdminUser ? <AdminAccountsPanel /> : <ChangePasswordForm />}
    </section>
  );
}
import { Link, NavLink, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { count } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Minh<span>ShoeStore</span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>
          <NavLink to="/products">Sản phẩm</NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          <NavLink to="/contact">Liên hệ</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/orders">Đơn hàng của tôi</NavLink>
              <NavLink to="/account">Tài khoản</NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <NavLink to="/admin" end>
                Quản trị
              </NavLink>
              <NavLink to="/admin/orders">Quản lý Đơn hàng</NavLink>
            </>
          )}
        </nav>

        <div className="header-actions">
          <Link to="/cart" className="cart-btn">
            🛒 Giỏ hàng ({count})
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/account" className="header-user-badge">
                {user?.fullName || user?.email} ({user?.role})
              </Link>
              <button
                type="button"
                className="logout-btn"
                onClick={handleLogout}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="auth-nav-link">
                Đăng nhập
              </NavLink>
              <NavLink to="/register" className="auth-nav-link">
                Đăng ký
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../context/AuthContext";
import { createOrder } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

const FALLBACK_IMAGE = "/assets/hero.png";

type FormData = {
  customerName: string;
  phone: string;
  address: string;
};

type CartItemImageFields = {
  imageUrl?: string | null;
  image_url?: string | null;
  image?: string | null;
};

export function resolveAssetUrl(raw?: string | null): string {
  if (!raw || !raw.trim()) return FALLBACK_IMAGE;

  let trimmed = raw.trim();
  if (/^(https?:\/\/|data:)/i.test(trimmed)) return trimmed;

  try {
    trimmed = decodeURIComponent(trimmed);
  } catch {
    // Giữ nguyên nếu chuỗi có ký tự % không hợp lệ
  }

  const clean = trimmed.replace(/^\/+/, "");
  const normalized = clean.startsWith("assets/")
    ? `/${clean}`
    : `/assets/${clean}`;

  return normalized
    .split("/")
    .map((segment, index) =>
      index === 0 ? segment : encodeURIComponent(segment)
    )
    .join("/");
}

function extractOrderId(payload: unknown): number | null {
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as Record<string, unknown>;
  const nestedOrder =
    obj.order && typeof obj.order === "object"
      ? (obj.order as Record<string, unknown>)
      : null;
  const nestedData =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : null;

  const rawId =
    nestedOrder?.id ??
    obj.id ??
    obj.orderId ??
    nestedData?.id ??
    (nestedData?.order && typeof nestedData.order === "object"
      ? (nestedData.order as Record<string, unknown>).id
      : undefined);

  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export default function CartPage() {
  const { items, total, changeQuantity, remove, clear } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [form, setForm] = useState<FormData>({
    customerName: user?.fullName || "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  if (items.length === 0) {
    return (
      <div className="container status">
        <p>Giỏ hàng đang trống.</p>
        <Link to="/" className="back-link">
          ← Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  const totalQuantity = items.reduce(
    (sum, item) => sum + Math.max(1, Number(item.quantity) || 1),
    0
  );

  const handleChange = (name: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (form.customerName.trim().length < 2) {
      e.customerName = "Nhập họ tên";
    }
    if (!/^0\d{9}$/.test(form.phone.trim())) {
      e.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    }
    if (form.address.trim().length < 5) {
      e.address = "Nhập địa chỉ giao hàng";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleOpenCustomerForm = () => {
    setServerError("");
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName || user?.fullName || "",
    }));
    setShowCustomerForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    const normalizedItems = items
      .map((i) => ({
        productId: Number(i.productId),
        quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)),
      }))
      .filter((i) => Number.isInteger(i.productId) && i.productId > 0);

    if (normalizedItems.length === 0) {
      setServerError("Danh sách sản phẩm trong giỏ không hợp lệ.");
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      const response = await createOrder({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        items: normalizedItems,
      });

      const orderId = extractOrderId(response);
      clear();

      if (orderId) {
        navigate(`/orders/${orderId}`, {
          replace: true,
          state: { placed: true },
        });
      } else {
        navigate("/orders", { replace: true });
      }
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="cart-page">
      <h2>Giỏ hàng của bạn</h2>

      {serverError && <div className="order-error">{serverError}</div>}

      <div className={showCustomerForm ? "cart-layout" : ""}>
        <div>
          <div className="cart-table-wrap">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Đơn giá</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const maxQty = Number(item.stock ?? 99);
                  const lineTotal = Number(item.price) * Number(item.quantity);
                  const extra = item as typeof item & CartItemImageFields;
                  const rawImage =
                    extra.imageUrl ?? extra.image_url ?? extra.image ?? "";
                  const imgSrc = resolveAssetUrl(rawImage);

                  return (
                    <tr key={`${item.productId}-${idx}`}>
                      <td>
                        <div className="cart-product-cell">
                          <img
                            src={imgSrc}
                            alt={item.name}
                            className="cart-product-thumb"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (target.dataset.fallbackApplied) return;
                              target.dataset.fallbackApplied = "1";
                              target.src = FALLBACK_IMAGE;
                            }}
                          />
                          <Link
                            to={`/products/${item.productId}`}
                            className="cart-product-name"
                          >
                            {item.name}
                          </Link>
                        </div>
                      </td>
                      <td>{formatPrice(Number(item.price))}</td>
                      <td>
                        <div className="qty">
                          <button
                            type="button"
                            aria-label="Giảm số lượng"
                            onClick={() =>
                              changeQuantity(item.productId, item.quantity - 1)
                            }
                          >
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Tăng số lượng"
                            disabled={item.quantity >= maxQty}
                            onClick={() =>
                              changeQuantity(item.productId, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <strong>{formatPrice(lineTotal)}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => remove(item.productId)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="cart-summary">
            <div>
              <span>
                Tổng cộng ({items.length} mẫu · {totalQuantity} sản phẩm):{" "}
              </span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <div className="cart-summary-actions">
              <button
                type="button"
                className="btn clear-btn"
                onClick={() => {
                  setShowCustomerForm(false);
                  clear();
                }}
              >
                Xóa giỏ hàng
              </button>

              {!showCustomerForm && (
                <button
                  type="button"
                  className="btn"
                  onClick={handleOpenCustomerForm}
                >
                  Đặt hàng
                </button>
              )}
            </div>
          </div>
        </div>

        {showCustomerForm && (
          <aside className="checkout-box">
            <h3>Thông tin khách hàng</h3>
            <form className="checkout-form" onSubmit={handleSubmit} noValidate>
              <div className="checkout-field">
                <label htmlFor="customer-name">Họ tên</label>
                <input
                  id="customer-name"
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={form.customerName}
                  onChange={(e) => handleChange("customerName", e.target.value)}
                />
                {errors.customerName && (
                  <small className="order-error">{errors.customerName}</small>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="customer-phone">Số điện thoại</label>
                <input
                  id="customer-phone"
                  type="tel"
                  placeholder="0912345678"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
                {errors.phone && (
                  <small className="order-error">{errors.phone}</small>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="customer-address">Địa chỉ nhận hàng</label>
                <textarea
                  id="customer-address"
                  rows={3}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                />
                {errors.address && (
                  <small className="order-error">{errors.address}</small>
                )}
              </div>

              <div className="checkout-order-summary">
                {items.map((item, idx) => (
                  <div
                    key={`summary-${item.productId}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <strong>
                      {formatPrice(Number(item.price) * Number(item.quantity))}
                    </strong>
                  </div>
                ))}
                <div className="checkout-order-total">
                  <span>Tổng thanh toán</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
              </div>

              {serverError && <div className="order-error">{serverError}</div>}

              <div className="checkout-actions">
                <button className="btn" type="submit" disabled={submitting}>
                  {submitting ? "Đang gửi đơn..." : "Xác nhận đặt hàng"}
                </button>
                <button
                  type="button"
                  className="btn clear-btn"
                  disabled={submitting}
                  onClick={() => setShowCustomerForm(false)}
                >
                  Ẩn form
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </section>
  );
}
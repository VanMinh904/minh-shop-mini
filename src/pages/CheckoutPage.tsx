import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart";
import { createOrder } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

type FormData = {
  customerName: string;
  phone: string;
  address: string;
};

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData>({ customerName: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  if (items.length === 0) {
    return (
      <div className="container status">
        <p>Giỏ hàng đang trống.</p>
        <Link to="/">← Tiếp tục mua sắm</Link>
      </div>
    );
  }

  const handleChange = (name: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (form.customerName.trim().length < 2) e.customerName = "Nhập họ tên";
    if (!/^0\d{9}$/.test(form.phone.trim())) e.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    if (form.address.trim().length < 5) e.address = "Nhập địa chỉ giao hàng";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError("");
    try {
        const order = await createOrder({
            ...form,
            items: items.map((i) => ({
                productId: i.productId,
                quantity: i.quantity,
            })),
        });
      clear();
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container checkout">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h2>Thông tin giao hàng</h2>
        <label>
          Họ tên
          <input
            value={form.customerName}
            onChange={(e) => handleChange("customerName", e.target.value)}
          />
          {errors.customerName && <small className="error">{errors.customerName}</small>}
        </label>
        <label>
          Số điện thoại
          <input value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} />
          {errors.phone && <small className="error">{errors.phone}</small>}
        </label>
        <label>
          Địa chỉ
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => handleChange("address", e.target.value)}
          />
          {errors.address && <small className="error">{errors.address}</small>}
        </label>
        {serverError && <p className="error">{serverError}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Đang gửi..." : `Đặt hàng · ${formatPrice(total)}`}
        </button>
      </form>

      <aside className="order-summary">
            <h3>Đơn hàng ({items.length} sản phẩm)</h3>
            {items.map((item) => (
                <p key={item.productId}>
                {item.name} × {item.quantity}
                <span>{formatPrice(item.price * item.quantity)}</span>
                </p>
            ))}
            <p className="order-total">
                Tổng cộng <strong>{formatPrice(total)}</strong>
            </p>
        </aside>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api, getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

type OrderItemDetail = {
  id?: number;
  productId?: number;
  product_id?: number;
  productName?: string;
  product_name?: string;
  name?: string;
  price?: number | string;
  unitPrice?: number | string;
  unit_price?: number | string;
  productPrice?: number | string;
  product_price?: number | string;
  quantity: number | string;
  product?: {
    price?: number | string;
    name?: string;
  };
};

type OrderDetail = {
  id: number;
  customerName?: string;
  customer_name?: string;
  phone: string;
  address: string;
  status?: string;
  totalAmount?: number | string;
  total_amount?: number | string;
  total?: number | string;
  createdAt?: string;
  created_at?: string;
  items?: OrderItemDetail[];
};

function parseAmount(val: unknown): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^\d.-]/g, "");
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

function normalizeOrderResponse(payload: unknown): OrderDetail | null {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload as Record<string, unknown>;
  const target =
    raw.data && typeof raw.data === "object"
      ? (raw.data as Record<string, unknown>)
      : raw.order && typeof raw.order === "object"
      ? (raw.order as Record<string, unknown>)
      : raw;

  if (!target.id) return null;
  return target as unknown as OrderDetail;
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const numericId = Number(id);
    if (!id || Number.isNaN(numericId) || numericId <= 0) {
      setOrder(null);
      setError("Mã đơn hàng không hợp lệ.");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    api
      .get(`/orders/${numericId}`)
      .then((res) => {
        if (!active) return;
        const parsed = normalizeOrderResponse(res.data);
        if (!parsed) {
          setOrder(null);
          setError("Không tìm thấy thông tin đơn hàng.");
        } else {
          setOrder(parsed);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setOrder(null);
        setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <p className="container status">Đang tải thông tin đơn hàng...</p>;
  }

  if (error || !order) {
    return (
      <div className="container status">
        <p className="order-error">{error || "Không tìm thấy đơn hàng."}</p>
        <Link to="/" className="back-link">
          ← Về trang chủ
        </Link>
      </div>
    );
  }

  const customerName = order.customerName ?? order.customer_name ?? "Khách hàng";
  const createdAtRaw = order.createdAt ?? order.created_at;
  const createdAtText = createdAtRaw
    ? new Date(createdAtRaw).toLocaleString("vi-VN")
    : "";
  const items = Array.isArray(order.items) ? order.items : [];

  const displayTotal = parseAmount(
    order.totalAmount ??
      order.total_amount ??
      order.total ??
      items.reduce(
        (sum, item) =>
          sum +
          parseAmount(
            item.price ??
              item.unitPrice ??
              item.unit_price ??
              item.productPrice ??
              item.product_price ??
              item.product?.price
          ) *
            Math.max(1, parseAmount(item.quantity)),
        0
      )
  );

  return (
    <section className="cart-page">
      <div className="detail-top-bar">
        <Link to="/" className="back-link">
          ← Tiếp tục mua sắm
        </Link>
      </div>

      <div className="checkout-box" style={{ marginBottom: "20px" }}>
        <h2>Đặt hàng thành công · Mã đơn #{order.id}</h2>
        <p className="toast-inline">
          Cảm ơn bạn đã đặt hàng tại MinhShoeStore. Đơn hàng của bạn đã được ghi
          nhận vào hệ thống.
        </p>

        <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
          <div>
            <strong>Người nhận:</strong> {customerName}
          </div>
          <div>
            <strong>Số điện thoại:</strong> {order.phone}
          </div>
          <div>
            <strong>Địa chỉ giao hàng:</strong> {order.address}
          </div>
          {order.status && (
            <div>
              <strong>Trạng thái:</strong> {order.status}
            </div>
          )}
          {createdAtText && (
            <div>
              <strong>Thời gian đặt:</strong> {createdAtText}
            </div>
          )}
        </div>
      </div>

      {items.length > 0 && (
        <div className="cart-table-wrap">
          <table className="cart-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const productId = item.productId ?? item.product_id;
                const productName =
                  item.productName ??
                  item.product_name ??
                  item.name ??
                  item.product?.name ??
                  `Sản phẩm #${productId ?? idx + 1}`;
                const rawPrice =
                  item.price ??
                  item.unitPrice ??
                  item.unit_price ??
                  item.productPrice ??
                  item.product_price ??
                  item.product?.price;

                let price = parseAmount(rawPrice);
                const quantity = Math.max(1, parseAmount(item.quantity));

                if (price === 0 && items.length === 1 && displayTotal > 0) {
                  price = Math.round(displayTotal / quantity);
                }

                const lineTotal = price * quantity;

                return (
                  <tr key={`${productId ?? idx}-${idx}`}>
                    <td>
                      {productId ? (
                        <Link
                          to={`/products/${productId}`}
                          className="cart-product-name"
                        >
                          {productName}
                        </Link>
                      ) : (
                        <span>{productName}</span>
                      )}
                    </td>
                    <td>{formatPrice(price)}</td>
                    <td>{quantity}</td>
                    <td>
                      <strong>{formatPrice(lineTotal)}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="cart-summary">
        <div>
          <span>Tổng thanh toán: </span>
          <strong>{formatPrice(displayTotal)}</strong>
        </div>

        <div className="cart-summary-actions">
          <Link to="/products" className="btn detail-btn">
            Xem thêm sản phẩm
          </Link>
          <Link to="/" className="btn">
            Về trang chủ
          </Link>
        </div>
      </div>
    </section>
  );
}
import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function CartPage() {
  const { items, total, changeQuantity, remove, clear } = useCart();
  const [orderMessage, setOrderMessage] = useState("");

  const handleCheckout = () => {
    if (items.length === 0) return;
    setOrderMessage(
      `Đặt hàng thành công! Tổng thanh toán: ${formatPrice(total)}. Cảm ơn bạn đã mua sắm tại MinhShoeStore.`
    );
    clear();
  };

  if (items.length === 0) {
    return (
      <div className="container status">
        {orderMessage && <p className="order-success">{orderMessage}</p>}
        <p>Giỏ hàng đang trống.</p>
        <Link to="/" className="back-link">
          ← Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h2 className="section-title">Giỏ hàng</h2>

      {orderMessage && <p className="order-success">{orderMessage}</p>}

      <table className="cart-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Size</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ product, quantity, size }) => (
            <tr key={`${product.id}-${String(size)}`}>
              <td>
                <Link to={`/products/${product.id}`}>{product.name}</Link>
              </td>
              <td>{size === "default" ? "—" : size}</td>
              <td>{formatPrice(product.price)}</td>
              <td>
                <div className="qty">
                  <button
                    type="button"
                    onClick={() =>
                      changeQuantity(product.id, quantity - 1, size)
                    }
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      changeQuantity(product.id, quantity + 1, size)
                    }
                    disabled={quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
              </td>
              <td>{formatPrice(product.price * quantity)}</td>
              <td>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => remove(product.id, size)}
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary">
        <span>
          Tổng cộng: <strong>{formatPrice(total)}</strong>
        </span>
        <div className="cart-summary-actions">
          <button type="button" className="btn clear-btn" onClick={clear}>
            Xóa hết
          </button>
          <button
            type="button"
            className="btn checkout-btn"
            onClick={handleCheckout}
          >
            Đặt hàng
          </button>
        </div>
      </div>
    </div>
  );
}
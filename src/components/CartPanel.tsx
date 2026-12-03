import { Link } from "react-router";
import { getProductSizeStockMap } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onCheckout?: () => void;
};

export default function CartPanel({ isOpen, onClose, onCheckout }: Props) {
  const { items, total, changeQuantity, remove, clear } = useCart();

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Giỏ hàng của bạn</h3>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart-box">
            <p className="empty-cart">
              Giỏ hàng đang trống. Hãy chọn một đôi giày nhé!
            </p>
            <button type="button" className="btn" onClick={onClose}>
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {items.map((item) => {
                const sizeMap = getProductSizeStockMap(item.product);
                const maxForSize =
                  typeof item.size === "number"
                    ? sizeMap[item.size] ?? item.product.stock
                    : item.product.stock;

                return (
                  <div
                    key={`${item.product.id}-${String(item.size)}`}
                    className="cart-item"
                  >
                    <Link
                      to={`/products/${item.product.id}`}
                      onClick={onClose}
                    >
                      <img src={item.product.image} alt={item.product.name} />
                    </Link>

                    <div className="cart-info">
                      <Link
                        to={`/products/${item.product.id}`}
                        onClick={onClose}
                      >
                        <h4>{item.product.name}</h4>
                      </Link>
                      <p className="cart-meta">
                        {item.size !== "default" && (
                          <>
                            Size: <strong>{item.size}</strong> ·{" "}
                          </>
                        )}
                        {formatPrice(item.product.price)}
                      </p>

                      <div className="qty-controls">
                        <button
                          type="button"
                          onClick={() =>
                            changeQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.size
                            )
                          }
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            changeQuantity(
                              item.product.id,
                              item.quantity + 1,
                              item.size
                            )
                          }
                          disabled={item.quantity >= maxForSize}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => remove(item.product.id, item.size)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="modal-footer">
              <div className="total-row">
                <span>Tổng thanh toán:</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <div className="cart-actions">
                <button type="button" className="btn clear-btn" onClick={clear}>
                  Xóa hết
                </button>
                <Link
                  to="/cart"
                  className="btn checkout-btn"
                  onClick={() => {
                    onCheckout?.();
                    onClose();
                  }}
                >
                  Xem trang giỏ hàng
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
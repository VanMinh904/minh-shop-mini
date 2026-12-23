import { useEffect } from "react";
import { Link } from "react-router";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

const FALLBACK_IMAGE = "/assets/hero.png";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onCheckout?: () => void;
};

function resolveAssetUrl(raw?: string | null): string {
  if (!raw || !raw.trim()) return FALLBACK_IMAGE;
  const trimmed = raw.trim();
  if (/^(https?:\/\/|data:)/i.test(trimmed)) return trimmed;
  const normalized = trimmed.startsWith("/")
    ? trimmed
    : `/assets/${trimmed.replace(/^assets\//i, "")}`;
  return encodeURI(normalized);
}

export default function CartPanel({ isOpen, onClose, onCheckout }: Props) {
  const { items, total, changeQuantity, remove, clear } = useCart();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-label="Giỏ hàng của bạn"
        onClick={(e) => e.stopPropagation()}
      >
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
                const maxQty = Number(item.stock ?? 99);
                const imgSrc = resolveAssetUrl(
                  item.imageUrl ??
                    (item as { image_url?: string; image?: string }).image_url ??
                    (item as { image_url?: string; image?: string }).image
                );

                return (
                  <div key={item.productId} className="cart-item">
                    <Link
                      to={`/products/${item.productId}`}
                      onClick={onClose}
                    >
                      <img
                        src={imgSrc}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    </Link>

                    <div className="cart-info">
                      <Link
                        to={`/products/${item.productId}`}
                        onClick={onClose}
                      >
                        <h4>{item.name}</h4>
                      </Link>
                      <p className="cart-meta">{formatPrice(Number(item.price))}</p>

                      <div className="qty-controls">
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
                          onClick={() =>
                            changeQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={item.quantity >= maxQty}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => remove(item.productId)}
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
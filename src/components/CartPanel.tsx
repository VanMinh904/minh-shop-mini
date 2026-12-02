import { calcTotal, type CartItem } from "../utils/cart";
import { formatPrice } from "../utils/format";

type Props = {
  isOpen: boolean;
  items: CartItem[];
  availableStocks?: Record<number, number>;
  onClose: () => void;
  onUpdateQty: (productId: number, size: number, delta: number) => void;
  onRemoveItem: (productId: number, size: number) => void;
  onClear?: () => void;
  onCheckout: () => void;
};

export default function CartPanel({
  isOpen,
  items,
  availableStocks,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClear,
  onCheckout,
}: Props) {
  if (!isOpen) return null;

  const totalPrice = calcTotal(items);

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
                const sizeNum = Number(item.size);
                const extraStock = availableStocks?.[item.product.id];
                const canIncrement =
                  extraStock !== undefined
                    ? extraStock > 0 && item.quantity < item.product.stock
                    : item.quantity < item.product.stock;

                return (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="cart-item"
                  >
                    <img src={item.product.image} alt={item.product.name} />
                    <div className="cart-info">
                      <h4>{item.product.name}</h4>
                      <p className="cart-meta">
                        Size: <strong>{item.size}</strong> ·{" "}
                        {formatPrice(item.product.price)}
                      </p>
                      <div className="qty-controls">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.product.id, sizeNum, -1)
                          }
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.product.id, sizeNum, 1)
                          }
                          disabled={!canIncrement}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() =>
                            onRemoveItem(item.product.id, sizeNum)
                          }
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
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
              <div className="cart-actions">
                {onClear && (
                  <button
                    type="button"
                    className="btn clear-btn"
                    onClick={onClear}
                  >
                    Xóa hết
                  </button>
                )}
                <button
                  type="button"
                  className="btn checkout-btn"
                  onClick={onCheckout}
                >
                  Đặt hàng ngay
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
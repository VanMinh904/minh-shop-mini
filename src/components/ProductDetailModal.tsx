import { useEffect, useState } from "react";
import { getProductSizeStockMap, type Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type Props = {
  product: Product | null;
  onClose: () => void;
  onAddToCart?: (product: Product, size: number) => void;
};

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: Props) {
  const { add } = useCart();
  const [selectedSize, setSelectedSize] = useState<number>(40);

  useEffect(() => {
    if (!product) return;
    const sizeMap = getProductSizeStockMap(product);
    const firstAvailable =
      product.sizes.find((s) => (sizeMap[s] ?? 0) > 0) ??
      product.sizes[0] ??
      40;
    setSelectedSize(firstAvailable);
  }, [product]);

  if (!product) return null;

  const sizeMap = getProductSizeStockMap(product);
  const selectedStock = sizeMap[selectedSize] ?? 0;
  const isAllOut = product.stock <= 0;

  const handleAdd = () => {
    if (isAllOut || selectedStock <= 0) return;
    add(product, 1, selectedSize);
    onAddToCart?.(product, selectedSize);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box detail-modal-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Chi tiết sản phẩm</h3>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Đóng chi tiết"
          >
            ✕
          </button>
        </div>

        <div className="detail-grid">
          <div className="detail-img-wrap">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="detail-info">
            <div className="product-meta-top">
              <span className="product-brand">{product.brand}</span>
              <span>•</span>
              <span>{product.category}</span>
            </div>

            <h2 className="detail-title">{product.name}</h2>
            <p className="detail-price">{formatPrice(product.price)}</p>

            <p className="detail-desc">
              {product.description ||
                `Thiết kế chính hãng từ ${product.brand}, chất liệu bền bỉ, êm chân, phù hợp mang hằng ngày và vận động.`}
            </p>

            <div className="detail-stock-box">
              <span>
                Tổng tồn kho: <strong>{product.stock} đôi</strong>
              </span>
              <span>
                Size {selectedSize}:{" "}
                <strong>
                  {selectedStock > 0 ? `Còn ${selectedStock} đôi` : "Hết hàng"}
                </strong>
              </span>
            </div>

            {product.sizes.length > 0 && (
              <div className="size-selector">
                <span className="size-label">Chọn size:</span>
                <div className="size-list">
                  {product.sizes.map((size) => {
                    const qty = sizeMap[size] ?? 0;
                    return (
                      <button
                        key={size}
                        type="button"
                        className={`size-btn ${selectedSize === size ? "active" : ""}`}
                        onClick={() => setSelectedSize(size)}
                        disabled={qty <= 0}
                        title={qty <= 0 ? `Size ${size} hết hàng` : `Còn ${qty}`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="detail-actions">
              <button
                type="button"
                className="btn detail-add-btn"
                disabled={isAllOut || selectedStock <= 0}
                onClick={handleAdd}
              >
                {isAllOut
                  ? "Hết hàng"
                  : selectedStock <= 0
                  ? `Hết size ${selectedSize}`
                  : `+ Thêm size ${selectedSize} vào giỏ`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
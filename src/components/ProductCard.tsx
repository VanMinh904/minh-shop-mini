import { useEffect, useState } from "react";
import { getProductSizeStockMap, type Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
  onAdd?: (product: Product, size?: number) => void;
  onAddToCart?: (product: Product, size: number) => void;
  onViewDetail?: (product: Product) => void;
};

export default function ProductCard({
  product,
  onAdd,
  onAddToCart,
  onViewDetail,
}: Props) {
  const sizeStockMap = getProductSizeStockMap(product);
  const firstAvailableSize =
    product.sizes.find((s) => (sizeStockMap[s] ?? 0) > 0) ??
    product.sizes[0] ??
    40;

  const [selectedSize, setSelectedSize] = useState<number>(firstAvailableSize);

  useEffect(() => {
    const currentSizeStock = sizeStockMap[selectedSize] ?? 0;
    if (currentSizeStock <= 0) {
      const nextAvailable = product.sizes.find((s) => (sizeStockMap[s] ?? 0) > 0);
      if (nextAvailable !== undefined) {
        setSelectedSize(nextAvailable);
      }
    }
  }, [product, selectedSize, sizeStockMap]);

  const totalAvailable = product.sizes.reduce(
    (sum, s) => sum + (sizeStockMap[s] ?? 0),
    0
  );
  const isAllOutOfStock = totalAvailable === 0 || product.stock === 0;
  const selectedSizeStock = sizeStockMap[selectedSize] ?? 0;
  const isSelectedSizeOut = selectedSizeStock <= 0;

  const handleAddClick = () => {
    if (isAllOutOfStock || isSelectedSizeOut) return;
    if (onAddToCart) {
      onAddToCart(product, selectedSize);
    } else if (onAdd) {
      onAdd(product, selectedSize);
    }
  };

  return (
    <article className={`product-card ${isAllOutOfStock ? "is-sold-out" : ""}`}>
      <div
        className="product-img-wrap clickable"
        onClick={() => onViewDetail?.(product)}
        title="Bấm để xem chi tiết"
      >
        <img src={product.image} alt={product.name} loading="lazy" />
        {isAllOutOfStock ? (
          <span className="badge-out">Hết hàng</span>
        ) : (
          <span className="badge-stock">Còn {product.stock} đôi</span>
        )}
      </div>

      <div className="product-body">
        <div className="product-meta-top">
          <span className="product-brand">{product.brand}</span>
          <span className="product-dot">•</span>
          <span className="product-category">{product.category}</span>
        </div>

        <h3
          className="product-title clickable"
          title={product.name}
          onClick={() => onViewDetail?.(product)}
        >
          {product.name}
        </h3>

        <div className="size-selector">
          <span className="size-label">Size:</span>
          <div className="size-list">
            {product.sizes.map((size) => {
              const sizeQty = sizeStockMap[size] ?? 0;
              const sizeOut = sizeQty <= 0;
              return (
                <button
                  key={size}
                  type="button"
                  className={`size-btn ${selectedSize === size ? "active" : ""}`}
                  onClick={() => setSelectedSize(size)}
                  disabled={sizeOut}
                  title={sizeOut ? `Size ${size} hết hàng` : `Còn ${sizeQty}`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        <div className="product-footer">
          <p className="product-price">{formatPrice(product.price)}</p>

          <div className="card-btn-group">
            <button
              type="button"
              className="btn detail-btn"
              onClick={() => onViewDetail?.(product)}
            >
              Chi tiết
            </button>
            <button
              type="button"
              className="btn add-btn"
              disabled={isAllOutOfStock || isSelectedSizeOut}
              onClick={handleAddClick}
            >
              {isAllOutOfStock
                ? "Hết hàng"
                : isSelectedSizeOut
                ? `Hết size ${selectedSize}`
                : `+ Thêm size ${selectedSize}`}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
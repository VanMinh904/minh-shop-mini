import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductSizeStockMap } from "../data/products";
import { getProductById, getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import ProductList from "../components/ProductList";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<number | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQuantity(1);

    const numericId = Number(id);
    if (!id || Number.isNaN(numericId)) {
      setProduct(undefined);
      setRelated([]);
      setLoading(false);
      return;
    }

    Promise.all([getProductById(numericId), getProducts()])
      .then(([found, all]) => {
        if (!active) return;
        const matched =
          found ?? all.find((item) => String(item.id) === String(id));
        setProduct(matched);

        if (matched) {
          const sameCategory = all
            .filter(
              (item) =>
                item.category.toLowerCase() === matched.category.toLowerCase() &&
                item.id !== matched.id
            )
            .slice(0, 3);
          setRelated(sameCategory);
        } else {
          setRelated([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const stockMap = useMemo(
    () => (product ? getProductSizeStockMap(product) : {}),
    [product]
  );

  useEffect(() => {
    if (!product) return;
    const firstAvailable =
      product.sizes.find((s) => (stockMap[s] ?? 0) > 0) ?? product.sizes[0];
    setSelectedSize(firstAvailable);
    setQuantity(1);
  }, [product, stockMap]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  if (loading) {
    return <p className="container status">Đang tải...</p>;
  }

  if (!product) {
    return (
      <div className="container status">
        <p>Không tìm thấy sản phẩm.</p>
        <Link to="/" className="back-link">
          ← Về trang chủ
        </Link>
      </div>
    );
  }

  const maxStock =
    selectedSize !== undefined ? (stockMap[selectedSize] ?? 0) : product.stock;
  const isSoldOut = product.stock <= 0 || maxStock <= 0;

  const handleBuy = () => {
    if (isSoldOut) return;
    const safeQty = Math.min(Math.max(1, quantity), Math.max(1, maxStock));
    (add as (item: Product, qty: number, size?: number) => void)(
      product,
      safeQty,
      selectedSize
    );
    navigate("/cart");
  };

  return (
    <div className="container detail-page">
      <div className="detail-top-bar">
        <button type="button" className="btn back-btn" onClick={handleBack}>
          ← Quay lại
        </button>
      </div>

      <div className="detail">
        <img src={product.image} alt={product.name} />

        <div className="detail-info">
          <div className="product-meta-top">
            {product.brand && (
              <>
                <span className="product-brand">{product.brand}</span>
                <span>•</span>
              </>
            )}
            <Link
              to={`/category/${encodeURIComponent(product.category)}`}
              className="product-category"
            >
              {product.category}
            </Link>
          </div>

          <h1>{product.name}</h1>
          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>
          <p>{product.description}</p>

          {product.sizes.length > 0 && (
            <div className="size-selector">
              <span className="size-label">Chọn size:</span>
              <div className="size-list">
                {product.sizes.map((size) => {
                  const sQty = stockMap[size] ?? 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={sQty <= 0}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`size-btn ${selectedSize === size ? "active" : ""}`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p>
            {selectedSize !== undefined ? (
              <>
                Còn lại (Size {selectedSize}): <strong>{maxStock}</strong> sản phẩm
              </>
            ) : (
              <>
                Còn lại: <strong>{product.stock}</strong> sản phẩm
              </>
            )}
          </p>

          {!isSoldOut ? (
            <div className="detail-actions">
              <input
                type="number"
                min={1}
                max={maxStock}
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    Math.max(1, Math.min(Number(e.target.value) || 1, maxStock))
                  )
                }
              />
              <button type="button" className="btn" onClick={handleBuy}>
                Mua ngay
              </button>
            </div>
          ) : (
            <span className="badge-out">Hết hàng</span>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="related-section">
          <ProductList title="Sản phẩm tương tự" items={related} />
        </div>
      )}
    </div>
  );
}
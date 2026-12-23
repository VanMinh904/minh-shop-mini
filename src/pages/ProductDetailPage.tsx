import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductById, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";
import ProductList from "../components/ProductList";

const FALLBACK_IMAGE = "/assets/hero.png";

type ProductWithExtras = Product & {
  image_url?: string | null;
  imageUrl?: string | null;
  brand?: string | null;
  categoryName?: string | null;
};

function resolveProductImage(raw?: string | null): string {
  if (!raw || !raw.trim()) return FALLBACK_IMAGE;
  const trimmed = raw.trim();
  if (/^(https?:\/\/|data:)/i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^\/+/, "");
  const normalized = clean.startsWith("assets/") ? `/${clean}` : `/assets/${clean}`;
  return encodeURI(normalized);
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedNotice, setAddedNotice] = useState("");

  useEffect(() => {
    const numericId = Number(id);
    if (!id || Number.isNaN(numericId) || numericId <= 0) {
      setProduct(null);
      setError("Mã sản phẩm không hợp lệ.");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setQuantity(1);
    setAddedNotice("");

    getProductById(numericId)
      .then((p) => {
        if (!active) return;
        setProduct(p);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setProduct(null);
        setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Sản phẩm cùng danh mục
  useEffect(() => {
    if (!product?.categoryId) {
      setRelated([]);
      return;
    }

    let active = true;
    getProducts({ categoryId: product.categoryId, limit: 4 })
      .then((res) => {
        if (!active) return;
        setRelated(
          res.items.filter((item) => Number(item.id) !== Number(product.id))
        );
      })
      .catch(() => {
        if (active) setRelated([]);
      });

    return () => {
      active = false;
    };
  }, [product]);

  if (loading) {
    return <p className="container status">Đang tải chi tiết sản phẩm...</p>;
  }

  if (error || !product) {
    return (
      <div className="container status">
        <p className="order-error">{error || "Không tìm thấy sản phẩm"}</p>
        <Link to="/" className="back-link">
          ← Về trang chủ
        </Link>
      </div>
    );
  }

  const extra = product as ProductWithExtras;
  const resolvedId = Number(extra.id ?? id);
  const stock = Math.max(0, Number(product.stock ?? 0));
  const isOutOfStock = stock <= 0;
  const maxQty = Math.max(1, stock);
  const safeQty = Math.min(Math.max(1, quantity), maxQty);
  const imageSrc = resolveProductImage(
    extra.imageUrl ?? extra.image_url ?? product.image
  );

  const handleAddToCart = () => {
    if (isOutOfStock || Number.isNaN(resolvedId) || resolvedId <= 0) return;

    const cleanName = String(product.name || "").trim();
    const numericPrice = Number(product.price ?? 0);

    const productToAdd = {
      ...product,
      id: resolvedId,
      name: cleanName,
      price: numericPrice,
      stock,
      image: imageSrc,
      imageUrl: imageSrc,
    } as Product;

    add(productToAdd, safeQty);
    setAddedNotice(`Đã thêm ${safeQty} sản phẩm "${cleanName}" vào giỏ hàng.`);
  };

  return (
    <div className="product-detail-page">
      <div className="detail-top-bar">
        <button
          type="button"
          className="btn back-btn"
          onClick={() => navigate(-1)}
        >
          ← Quay lại
        </button>
      </div>

      <article className="product-detail-card">
        <div className="product-detail-img">
          <img
            src={imageSrc}
            alt={product.name}
            onError={(e) => {
              const target = e.currentTarget;
              if (target.dataset.fallbackApplied) return;
              target.dataset.fallbackApplied = "1";
              target.src = FALLBACK_IMAGE;
            }}
          />
        </div>

        <div className="product-detail-info">
          {(extra.brand || extra.categoryName) && (
            <div className="product-meta-top">
              {extra.brand && <span className="product-brand">{extra.brand}</span>}
              {extra.brand && extra.categoryName && <span>·</span>}
              {extra.categoryName && (
                <span className="product-category">{extra.categoryName}</span>
              )}
            </div>
          )}

          <h1 className="product-detail-title">{product.name}</h1>

          <p className="product-detail-price">
            {formatPrice(Number(product.price ?? 0))}
          </p>

          <p className="product-detail-stock">
            Tình trạng: {isOutOfStock ? "Hết hàng" : `Còn ${stock} sản phẩm`}
          </p>

          <p className="product-detail-desc">
            {product.description || "Chưa có mô tả cho sản phẩm này."}
          </p>

          <div className="detail-actions">
            {!isOutOfStock && (
              <input
                type="number"
                min={1}
                max={stock}
                aria-label="Số lượng"
                value={safeQty}
                onChange={(e) => {
                  const nextVal = Number(e.target.value);
                  if (Number.isNaN(nextVal)) {
                    setQuantity(1);
                  } else {
                    setQuantity(Math.min(Math.max(1, nextVal), stock));
                  }
                }}
              />
            )}

            <button
              type="button"
              className="btn"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
            >
              {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}
            </button>

            <Link to="/cart" className="btn detail-btn">
              Xem giỏ hàng
            </Link>

            <Link to="/" className="btn detail-btn">
              Tiếp tục mua sắm
            </Link>
          </div>

          {addedNotice && <p className="toast-inline">{addedNotice}</p>}
        </div>
      </article>

      {related.length > 0 && (
        <section className="related-products-section">
          <ProductList title="Sản phẩm cùng danh mục" items={related} />
        </section>
      )}
    </div>
  );
}
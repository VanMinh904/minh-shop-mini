import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import { getProductSizeStockMap } from "../data/products";
import { getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

const HOME_LIMIT = 10;

export default function HomePage() {
  const { add } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [keyword, setKeyword] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("Tất cả");
  const [inStockOnly, setInStockOnly] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState<Record<number, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getProducts()
      .then((data) => {
        if (!active) return;
        setProducts(data);

        const initialSizes: Record<number, number> = {};
        data.forEach((p) => {
          const stockMap = getProductSizeStockMap(p);
          const availableSize =
            p.sizes.find((s) => (stockMap[s] ?? 0) > 0) ?? p.sizes[0];
          if (availableSize !== undefined) {
            initialSizes[p.id] = availableSize;
          }
        });
        setSelectedSizes(initialSizes);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Không tải được danh sách sản phẩm."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const brands = useMemo(() => {
    const set = new Set<string>(["Tất cả"]);
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    return products.filter((p) => {
      const matchBrand =
        selectedBrand === "Tất cả" ||
        p.brand.toLowerCase() === selectedBrand.toLowerCase();

      const matchKeyword =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q);

      const matchStock = !inStockOnly || p.stock > 0;

      return matchBrand && matchKeyword && matchStock;
    });
  }, [products, keyword, selectedBrand, inStockOnly]);

  // Luôn giới hạn tối đa 10 sản phẩm trên trang chủ
  const featuredProducts = useMemo(() => {
    return filteredProducts.slice(0, HOME_LIMIT);
  }, [filteredProducts]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleSelectSize = (productId: number, size: number) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product: Product) => {
    const stockMap = getProductSizeStockMap(product);
    const chosenSize =
      selectedSizes[product.id] ??
      product.sizes.find((s) => (stockMap[s] ?? 0) > 0) ??
      product.sizes[0];

    const sizeQty =
      chosenSize !== undefined ? (stockMap[chosenSize] ?? 0) : product.stock;
    if (product.stock <= 0 || sizeQty <= 0) return;

    (add as (item: Product, qty: number, size?: number) => void)(
      product,
      1,
      chosenSize
    );
    showToast(`Đã thêm "${product.name}" (Size ${chosenSize}) vào giỏ hàng`);
  };

  const handleReset = () => {
    setKeyword("");
    setSelectedBrand("Tất cả");
    setInStockOnly(false);
  };

  return (
    <div className="container">
      {/* Thanh tìm kiếm & lọc nhanh */}
      <div className="home-top-bar">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Tìm nhanh mẫu giày trên trang chủ..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            aria-label="Lọc theo thương hiệu"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === "Tất cả" ? "Tất cả thương hiệu" : b}
              </option>
            ))}
          </select>

          <label className={`stock-pill ${inStockOnly ? "is-checked" : ""}`}>
            <input
              type="checkbox"
              className="stock-checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            <span>Chỉ hiện còn hàng</span>
          </label>

          <button type="button" className="btn reset-btn" onClick={handleReset}>
            Đặt lại
          </button>
        </div>
      </div>

      {/* Banner */}
      <section className="banner">
        <div className="banner-glow" />
        <div className="banner-inner">
          <span className="banner-tag">MINHSHOESTORE • BỘ SƯU TẬP NỔI BẬT</span>
          <h1>Sneaker, Giày Chạy Bộ &amp; Giày Tây Chính Hãng</h1>
          <p>
            Khám phá 10 mẫu nổi bật trên trang chủ hoặc xem toàn bộ danh mục sản phẩm
            đầy đủ size &amp; tồn kho.
          </p>
          <div className="banner-actions">
            <Link to="/products" className="btn banner-btn">
              Xem tất cả sản phẩm
            </Link>
            <Link to="/about" className="banner-note">
              Đổi size miễn phí trong 7 ngày →
            </Link>
          </div>
        </div>
      </section>

      {/* Danh sách 10 sản phẩm trên trang chủ */}
      <section className="home-products-section">
        <div className="home-section-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Sản phẩm nổi bật ({featuredProducts.length}/{HOME_LIMIT})
          </h2>

          <Link to="/products" className="btn detail-btn">
            Xem tất cả ({products.length}) →
          </Link>
        </div>

        {loading && <p className="status">Đang tải sản phẩm...</p>}
        {!loading && error && <p className="status">{error}</p>}

        {!loading && !error && featuredProducts.length === 0 && (
          <div className="empty-text">
            <p>Không tìm thấy sản phẩm phù hợp.</p>
            <button
              type="button"
              className="btn"
              style={{ marginTop: 12 }}
              onClick={handleReset}
            >
              Đặt lại bộ lọc
            </button>
          </div>
        )}

        {!loading && !error && featuredProducts.length > 0 && (
          <div className="product-grid">
            {featuredProducts.map((product) => {
              const stockMap = getProductSizeStockMap(product);
              const activeSize =
                selectedSizes[product.id] ??
                product.sizes.find((s) => (stockMap[s] ?? 0) > 0) ??
                product.sizes[0];
              const activeSizeStock =
                activeSize !== undefined ? (stockMap[activeSize] ?? 0) : product.stock;
              const isSoldOut = product.stock <= 0 || activeSizeStock <= 0;

              return (
                <article
                  key={product.id}
                  className={`product-card ${product.stock <= 0 ? "is-sold-out" : ""}`}
                >
                  <div className="product-img-wrap">
                    <Link
                      to={`/products/${product.id}`}
                      aria-label={`Xem chi tiết ${product.name}`}
                      style={{ display: "block", width: "100%", height: "100%" }}
                    >
                      <img src={product.image} alt={product.name} loading="lazy" />
                    </Link>
                    {product.stock <= 0 ? (
                      <span className="badge-out">Hết hàng</span>
                    ) : (
                      <span className="badge-stock">
                        Size {activeSize}: còn {activeSizeStock}
                      </span>
                    )}
                  </div>

                  <div className="product-body">
                    <div className="product-meta-top">
                      <span className="product-brand">{product.brand}</span>
                      <span>•</span>
                      <span className="product-category">{product.category}</span>
                    </div>

                    <h3 className="product-title" title={product.name}>
                      <Link to={`/products/${product.id}`}>{product.name}</Link>
                    </h3>

                    {product.sizes.length > 0 && (
                      <div className="size-picker">
                        <span className="size-label">Size:</span>
                        <div className="size-list">
                          {product.sizes.map((size) => {
                            const qtyBySize = stockMap[size] ?? 0;
                            return (
                              <button
                                key={size}
                                type="button"
                                disabled={qtyBySize <= 0}
                                onClick={() => handleSelectSize(product.id, size)}
                                className={`size-btn ${
                                  activeSize === size ? "active" : ""
                                }`}
                              >
                                {size}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="product-footer">
                      <div className="product-price">{formatPrice(product.price)}</div>
                      <div className="card-btn-group">
                        <Link to={`/products/${product.id}`} className="btn detail-btn">
                          Chi tiết
                        </Link>
                        <button
                          type="button"
                          className="btn add-btn"
                          disabled={isSoldOut}
                          onClick={() => handleAddToCart(product)}
                        >
                          {product.stock <= 0
                            ? "Hết hàng"
                            : activeSizeStock <= 0
                            ? "Size hết"
                            : "Thêm vào giỏ"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {toastMessage && <div className="toast-notice">{toastMessage}</div>}
    </div>
  );
}
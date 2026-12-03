import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductSizeStockMap } from "../data/products";
import { getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type SortOption = "default" | "price-asc" | "price-desc" | "name-asc";

const PAGE_SIZE = 15;

export default function ProductsPage() {
  const { category } = useParams<{ category?: string }>();
  const { add } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    category ? decodeURIComponent(category) : "Tất cả"
  );
  const [selectedBrand, setSelectedBrand] = useState<string>("Tất cả");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Lưu size đang chọn theo từng product.id
  const [selectedSizes, setSelectedSizes] = useState<Record<number, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (category) {
      setSelectedCategory(decodeURIComponent(category));
    } else {
      setSelectedCategory("Tất cả");
    }
  }, [category]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getProducts()
      .then((data) => {
        if (!active) return;
        setProducts(data);

        // Khởi tạo size mặc định cho từng sản phẩm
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

  // Về lại trang 1 khi thay đổi điều kiện lọc hoặc sắp xếp
  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, selectedCategory, selectedBrand, sortBy, inStockOnly]);

  const categories = useMemo(() => {
    const set = new Set<string>(["Tất cả"]);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const brands = useMemo(() => {
    const set = new Set<string>(["Tất cả"]);
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    const list = products.filter((p) => {
      const matchCategory =
        selectedCategory === "Tất cả" ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();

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

      return matchCategory && matchBrand && matchKeyword && matchStock;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"));
    }
    return list;
  }, [products, keyword, selectedCategory, selectedBrand, sortBy, inStockOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  const paginationItems = useMemo<(number | "dots")[]>(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const items: (number | "dots")[] = [1];
    const left = Math.max(2, currentPage - 1);
    const right = Math.min(totalPages - 1, currentPage + 1);

    if (left > 2) {
      items.push("dots");
    }

    for (let page = left; page <= right; page++) {
      items.push(page);
    }

    if (right < totalPages - 1) {
      items.push("dots");
    }

    items.push(totalPages);
    return items;
  }, [currentPage, totalPages]);

  const goToPage = (page: number) => {
    const safePage = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(safePage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
    setSelectedCategory("Tất cả");
    setSelectedBrand("Tất cả");
    setSortBy("default");
    setInStockOnly(false);
    setCurrentPage(1);
  };

  return (
    <div className="container products-page">
      <div className="products-page-header">
        <div>
          <h1 className="section-title">
            {selectedCategory === "Tất cả"
              ? `Tất cả sản phẩm (${filteredProducts.length}/${products.length})`
              : `${selectedCategory} (${filteredProducts.length})`}
          </h1>
          <p className="products-subtitle">
            Hiển thị đầy đủ danh mục sneaker, giày chạy bộ, giày tây và phụ kiện chính hãng.
          </p>
        </div>
      </div>

      {/* Thanh tìm kiếm & lọc */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Tìm theo tên giày, thương hiệu, danh mục..."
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

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sắp xếp sản phẩm"
        >
          <option value="default">Sắp xếp: Mặc định</option>
          <option value="price-asc">Giá: Thấp đến cao</option>
          <option value="price-desc">Giá: Cao đến thấp</option>
          <option value="name-asc">Tên: A → Z</option>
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

      {/* Bộ lọc nhanh theo danh mục */}
      <div className="category-list">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`category-btn ${
              selectedCategory.toLowerCase() === cat.toLowerCase() ? "active" : ""
            }`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && <p className="status">Đang tải danh sách sản phẩm...</p>}

      {!loading && error && <p className="status">{error}</p>}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="empty-text">
          <p>Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.</p>
          <button
            type="button"
            className="btn"
            style={{ marginTop: 12 }}
            onClick={handleReset}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <>
          <div className="product-grid">
            {paginatedProducts.map((product) => {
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
                    {product.stock <= 0 ? (
                      <span className="badge-out">Hết hàng</span>
                    ) : (
                      <span className="badge-stock">
                        Size {activeSize}: còn {activeSizeStock}
                      </span>
                    )}
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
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
                                title={
                                  qtyBySize > 0
                                    ? `Size ${size} (còn ${qtyBySize})`
                                    : `Size ${size} (hết hàng)`
                                }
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

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Phân trang sản phẩm">
              <button
                type="button"
                className="page-btn page-nav-btn"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                ← Trước
              </button>

              <div className="page-numbers">
                {paginationItems.map((item, idx) =>
                  item === "dots" ? (
                    <span key={`dots-${idx}`} className="page-dots">
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      aria-current={currentPage === item ? "page" : undefined}
                      className={`page-btn ${currentPage === item ? "active" : ""}`}
                      onClick={() => goToPage(item)}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                className="page-btn page-nav-btn"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
              >
                Sau →
              </button>
            </nav>
          )}
        </>
      )}

      {toastMessage && <div className="toast-notice">{toastMessage}</div>}
    </div>
  );
}
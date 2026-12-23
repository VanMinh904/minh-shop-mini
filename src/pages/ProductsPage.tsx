import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import type { Product } from "../data/products";
import { getProductSizeStockMap } from "../data/products";
import { getCategories, getProducts } from "../services/productService";
import type { Category } from "../types/api";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type SortOption = "default" | "price-asc" | "price-desc" | "name-asc";

const PAGE_SIZE = 15;
const FALLBACK_IMAGE = "/assets/hero.png";

function extractProductArray(data: unknown): Product[] {
  if (Array.isArray(data)) return data as Product[];
  if (data && typeof data === "object" && "items" in data) {
    const items = (data as { items?: unknown }).items;
    if (Array.isArray(items)) return items as Product[];
  }
  return [];
}

function resolveAssetUrl(raw?: string | null): string {
  if (!raw || !raw.trim()) return FALLBACK_IMAGE;
  const trimmed = raw.trim();
  if (/^(https?:\/\/|data:)/i.test(trimmed)) return trimmed;
  const normalized = trimmed.startsWith("/")
    ? trimmed
    : `/assets/${trimmed.replace(/^assets\//i, "")}`;
  return encodeURI(normalized);
}

function getSafeSizes(product: Product): number[] {
  return Array.isArray(product.sizes) ? product.sizes : [];
}

export default function ProductsPage() {
  const { category } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { add } = useCart();

  // Đọc page và categoryId trực tiếp từ URL query string
  const urlPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const rawCategoryId = searchParams.get("categoryId");
  const urlCategoryId =
    rawCategoryId && Number(rawCategoryId) > 0 ? Number(rawCategoryId) : null;

  const [products, setProducts] = useState<Product[]>([]);
  const [categoriesApi, setCategoriesApi] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    category ? decodeURIComponent(category) : "Tất cả"
  );
  const [selectedBrand, setSelectedBrand] = useState<string>("Tất cả");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [inStockOnly, setInStockOnly] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState<Record<number, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hàm cập nhật URL query params (xóa param rỗng/mặc định cho link gọn đẹp)
  const updateUrlParams = (updates: {
    page?: number | null;
    categoryId?: number | null;
  }) => {
    const next = new URLSearchParams(searchParams);

    if (updates.page !== undefined) {
      if (!updates.page || updates.page <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(updates.page));
      }
    }

    if (updates.categoryId !== undefined) {
      if (!updates.categoryId || updates.categoryId <= 0) {
        next.delete("categoryId");
      } else {
        next.set("categoryId", String(updates.categoryId));
      }
    }

    setSearchParams(next, { replace: false });
  };

  // Đồng bộ param route /category/:category nếu có
  useEffect(() => {
    if (category) {
      setSelectedCategory(decodeURIComponent(category));
    } else if (!urlCategoryId) {
      setSelectedCategory("Tất cả");
    }
  }, [category, urlCategoryId]);

  // Tải danh sách categories để map categoryId <-> tên danh mục
  useEffect(() => {
    let active = true;
    getCategories()
      .then((cats) => {
        if (!active || !Array.isArray(cats)) return;
        setCategoriesApi(cats);
      })
      .catch(() => {
        // Fallback sang danh mục trích xuất từ products nếu /categories chưa có hoặc lỗi
      });
    return () => {
      active = false;
    };
  }, []);

  // Khi có categoryId trên URL và đã có danh sách categories từ API -> đồng bộ tên danh mục
  useEffect(() => {
    if (!urlCategoryId || categoriesApi.length === 0) return;
    const matched = categoriesApi.find((c) => Number(c.id) === urlCategoryId);
    if (matched?.name) {
      setSelectedCategory(matched.name);
    }
  }, [urlCategoryId, categoriesApi]);

  // Gọi API sản phẩm
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getProducts()
      .then((data) => {
        if (!active) return;
        const list = extractProductArray(data);
        setProducts(list);

        const initialSizes: Record<number, number> = {};
        list.forEach((p) => {
          const sizes = getSafeSizes(p);
          const stockMap = getProductSizeStockMap({ ...p, sizes });
          const availableSize =
            sizes.find((s) => (stockMap[s] ?? 0) > 0) ?? sizes[0];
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

  const categories = useMemo(() => {
    const set = new Set<string>(["Tất cả"]);
    categoriesApi.forEach((c) => {
      if (c.name) set.add(String(c.name));
    });
    products.forEach((p) => {
      if (p.category) set.add(String(p.category));
    });
    return Array.from(set);
  }, [categoriesApi, products]);

  const brands = useMemo(() => {
    const set = new Set<string>(["Tất cả"]);
    products.forEach((p) => {
      if (p.brand) set.add(String(p.brand));
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    const list = products.filter((p) => {
      const pCategoryId = Number(
        (p as { categoryId?: number; category_id?: number }).categoryId ??
          (p as { categoryId?: number; category_id?: number }).category_id ??
          0
      );
      const cat = String(p.category ?? "");
      const brand = String(p.brand ?? "");
      const name = String(p.name ?? "");
      const desc = String(p.description ?? "");
      const stock = Number(p.stock ?? 0);

      const matchCategoryId = !urlCategoryId || pCategoryId === urlCategoryId;
      const matchCategoryName =
        selectedCategory === "Tất cả" ||
        cat.toLowerCase() === selectedCategory.toLowerCase() ||
        Boolean(urlCategoryId && pCategoryId === urlCategoryId);

      const matchBrand =
        selectedBrand === "Tất cả" ||
        brand.toLowerCase() === selectedBrand.toLowerCase();

      const matchKeyword =
        !q ||
        name.toLowerCase().includes(q) ||
        brand.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q);

      const matchStock = !inStockOnly || stock > 0;

      return (
        matchCategoryId &&
        matchCategoryName &&
        matchBrand &&
        matchKeyword &&
        matchStock
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price ?? 0) - Number(b.price ?? 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price ?? 0) - Number(a.price ?? 0));
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) =>
        String(a.name ?? "").localeCompare(String(b.name ?? ""), "vi")
      );
    }
    return list;
  }, [
    products,
    keyword,
    selectedCategory,
    urlCategoryId,
    selectedBrand,
    sortBy,
    inStockOnly,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, urlPage), totalPages);

  useEffect(() => {
    if (!loading && urlPage > totalPages && totalPages >= 1) {
      updateUrlParams({ page: totalPages });
    }
  }, [loading, urlPage, totalPages]);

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

    if (left > 2) items.push("dots");
    for (let page = left; page <= right; page++) {
      items.push(page);
    }
    if (right < totalPages - 1) items.push("dots");

    items.push(totalPages);
    return items;
  }, [currentPage, totalPages]);

  const goToPage = (page: number) => {
    const safePage = Math.min(Math.max(1, page), totalPages);
    updateUrlParams({ page: safePage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectCategory = (catName: string) => {
    setSelectedCategory(catName);
    if (catName === "Tất cả") {
      updateUrlParams({ categoryId: null, page: 1 });
      return;
    }
    const found = categoriesApi.find(
      (c) => String(c.name ?? "").toLowerCase() === catName.toLowerCase()
    );
    updateUrlParams({
      categoryId: found ? Number(found.id) : null,
      page: 1,
    });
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
    const sizes = getSafeSizes(product);
    const stockMap = getProductSizeStockMap({ ...product, sizes });
    const stock = Number(product.stock ?? 0);

    const chosenSize =
      selectedSizes[product.id] ??
      sizes.find((s) => (stockMap[s] ?? 0) > 0) ??
      sizes[0];

    const hasSizeStock = sizes.length > 0 && chosenSize !== undefined;
    const sizeQty = hasSizeStock ? (stockMap[chosenSize] ?? 0) : stock;
    if (stock <= 0 || sizeQty <= 0) return;

    (add as (item: Product, qty: number, size?: number) => void)(
      product,
      1,
      chosenSize
    );
    showToast(
      chosenSize !== undefined
        ? `Đã thêm "${product.name}" (Size ${chosenSize}) vào giỏ hàng`
        : `Đã thêm "${product.name}" vào giỏ hàng`
    );
  };

  const handleReset = () => {
    setKeyword("");
    setSelectedCategory("Tất cả");
    setSelectedBrand("Tất cả");
    setSortBy("default");
    setInStockOnly(false);
    setSearchParams({}, { replace: false });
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

      <div className="search-bar">
        <input
          type="text"
          placeholder="Tìm theo tên giày, thương hiệu, danh mục..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            updateUrlParams({ page: 1 });
          }}
        />

        <select
          value={selectedBrand}
          onChange={(e) => {
            setSelectedBrand(e.target.value);
            updateUrlParams({ page: 1 });
          }}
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
          onChange={(e) => {
            setSortBy(e.target.value as SortOption);
            updateUrlParams({ page: 1 });
          }}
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
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              updateUrlParams({ page: 1 });
            }}
          />
          <span>Chỉ hiện còn hàng</span>
        </label>

        <button type="button" className="btn reset-btn" onClick={handleReset}>
          Đặt lại
        </button>
      </div>

      <div className="category-list">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`category-btn ${
              selectedCategory.toLowerCase() === cat.toLowerCase() ? "active" : ""
            }`}
            onClick={() => handleSelectCategory(cat)}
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
              const sizes = getSafeSizes(product);
              const stockMap = getProductSizeStockMap({ ...product, sizes });
              const stock = Number(product.stock ?? 0);

              const activeSize =
                selectedSizes[product.id] ??
                sizes.find((s) => (stockMap[s] ?? 0) > 0) ??
                sizes[0];
              const hasSizeStock = sizes.length > 0 && activeSize !== undefined;
              const activeSizeStock = hasSizeStock
                ? (stockMap[activeSize] ?? stock)
                : stock;
              const isSoldOut = stock <= 0 || (hasSizeStock && activeSizeStock <= 0);

              const rawImg =
                (product as { image_url?: string; imageUrl?: string; image?: string })
                  .image_url ??
                (product as { image_url?: string; imageUrl?: string; image?: string })
                  .imageUrl ??
                product.image;

              return (
                <article
                  key={product.id}
                  className={`product-card ${stock <= 0 ? "is-sold-out" : ""}`}
                >
                  <div className="product-img-wrap">
                    {stock <= 0 ? (
                      <span className="badge-out">Hết hàng</span>
                    ) : hasSizeStock ? (
                      <span className="badge-stock">
                        Size {activeSize}: còn {activeSizeStock}
                      </span>
                    ) : (
                      <span className="badge-stock">Còn {stock}</span>
                    )}
                    <img
                      src={resolveAssetUrl(rawImg)}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                  </div>

                  <div className="product-body">
                    <div className="product-meta-top">
                      <span className="product-brand">
                        {product.brand || "ShopMini"}
                      </span>
                      {product.category && (
                        <>
                          <span>•</span>
                          <span className="product-category">
                            {product.category}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="product-title" title={product.name}>
                      <Link to={`/products/${product.id}`}>{product.name}</Link>
                    </h3>

                    {sizes.length > 0 && (
                      <div className="size-picker">
                        <span className="size-label">Size:</span>
                        <div className="size-list">
                          {sizes.map((size) => {
                            const qtyBySize = stockMap[size] ?? stock;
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
                      <div className="product-price">
                        {formatPrice(Number(product.price ?? 0))}
                      </div>
                      <div className="card-btn-group">
                        <Link
                          to={`/products/${product.id}`}
                          className="btn detail-btn"
                        >
                          Chi tiết
                        </Link>
                        <button
                          type="button"
                          className="btn add-btn"
                          disabled={isSoldOut}
                          onClick={() => handleAddToCart(product)}
                        >
                          {stock <= 0
                            ? "Hết hàng"
                            : hasSizeStock && activeSizeStock <= 0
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
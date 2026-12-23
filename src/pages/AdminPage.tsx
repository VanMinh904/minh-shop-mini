import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, getErrorMessage } from "../services/api";
import { getAuthHeaders } from "../services/authService";
import { resolveAssetUrl } from "./CartPage";
import { formatPrice } from "../utils/format";

export type AdminProductItem = {
  id: number;
  name: string;
  price: number | string;
  stock?: number | string;
  category?: string;
  categoryName?: string;
  category_name?: string;
  description?: string;
  image?: string | null;
  imageUrl?: string | null;
  image_url?: string | null;
};

type EditDraft = {
  name: string;
  price: string;
  stock: string;
  category: string;
};

function parseNum(val: unknown, fallback = 0): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : fallback;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^\d.-]/g, "");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

function extractProductList(payload: unknown): AdminProductItem[] {
  if (Array.isArray(payload)) return payload as AdminProductItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const candidates = [obj.products, obj.data, obj.items, obj.rows];
    for (const c of candidates) {
      if (Array.isArray(c)) return c as AdminProductItem[];
    }
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      for (const c of [inner.products, inner.items, inner.data]) {
        if (Array.isArray(c)) return c as AdminProductItem[];
      }
    }
  }
  return [];
}

function getCategoryLabel(p: AdminProductItem): string {
  return (
    p.categoryName ||
    p.category_name ||
    p.category ||
    "Chưa phân loại"
  );
}

function getImageRaw(p: AdminProductItem): string {
  return p.imageUrl ?? p.image_url ?? p.image ?? "";
}

export default function AdminPage() {
  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Bộ lọc & tìm kiếm
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  // Form thêm mới
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("20");
  const [category, setCategory] = useState("Sneaker");
  const [image, setImage] = useState("");

  // Chỉnh sửa inline
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<EditDraft>({
    name: "",
    price: "",
    stock: "",
    category: "",
  });

  const authHeaders = () => ({
    ...(getAuthHeaders() as Record<string, string>),
  });

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/products", { headers: authHeaders() });
      setProducts(extractProductList(res.data));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      const cat = getCategoryLabel(p);
      if (cat) set.add(cat);
    });
    return ["ALL", ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return products.filter((p) => {
      const cat = getCategoryLabel(p);
      const matchCat =
        selectedCategory === "ALL" || cat === selectedCategory;
      const matchKey =
        !q ||
        p.name.toLowerCase().includes(q) ||
        String(p.id).includes(q) ||
        cat.toLowerCase().includes(q);
      return matchCat && matchKey;
    });
  }, [products, keyword, selectedCategory]);

  const stats = useMemo(() => {
    const totalCount = products.length;
    const totalStock = products.reduce(
      (sum, p) => sum + Math.max(0, parseNum(p.stock, 0)),
      0
    );
    const lowStock = products.filter(
      (p) => parseNum(p.stock, 0) <= 5
    ).length;
    return { totalCount, totalStock, lowStock };
  }, [products]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanName = name.trim();
    const numPrice = parseNum(price, -1);
    const numStock = Math.max(0, Math.floor(parseNum(stock, 0)));
    const cleanCategory = category.trim() || "Sneaker";
    const cleanImage = image.trim();

    if (cleanName.length < 2) {
      setError("Tên sản phẩm phải có ít nhất 2 ký tự.");
      return;
    }
    if (numPrice <= 0) {
      setError("Giá sản phẩm phải lớn hơn 0.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name: cleanName,
        price: numPrice,
        stock: numStock,
        category: cleanCategory,
      };
      if (cleanImage) {
        payload.image = cleanImage;
        payload.imageUrl = cleanImage;
      }

      await api.post("/products", payload, { headers: authHeaders() });
      setName("");
      setPrice("");
      setStock("20");
      setImage("");
      setNotice(`Đã thêm sản phẩm "${cleanName}".`);
      await fetchProducts();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (p: AdminProductItem) => {
    setError("");
    setNotice("");
    setEditingId(p.id);
    setDraft({
      name: p.name,
      price: String(parseNum(p.price, 0)),
      stock: String(parseNum(p.stock, 0)),
      category: getCategoryLabel(p),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id: number) => {
    setError("");
    setNotice("");

    const cleanName = draft.name.trim();
    const numPrice = parseNum(draft.price, -1);
    const numStock = Math.max(0, Math.floor(parseNum(draft.stock, 0)));

    if (cleanName.length < 2) {
      setError("Tên sản phẩm tối thiểu 2 ký tự.");
      return;
    }
    if (numPrice <= 0) {
      setError("Giá sản phẩm phải lớn hơn 0.");
      return;
    }

    setSavingId(id);
    try {
      await api.put(
        `/products/${id}`,
        {
          name: cleanName,
          price: numPrice,
          stock: numStock,
        },
        { headers: authHeaders() }
      );
      setEditingId(null);
      setNotice(`Đã cập nhật sản phẩm #${id}.`);
      await fetchProducts();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: number, productName: string) => {
    setError("");
    setNotice("");
    setDeletingId(id);
    try {
      await api.delete(`/products/${id}`, { headers: authHeaders() });
      setProducts((prev) => prev.filter((item) => item.id !== id));
      setNotice(`Đã xóa "${productName}" (#${id}).`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <h2>Quản trị sản phẩm (Admin)</h2>
          <p className="admin-subtitle">
            Quản lý toàn bộ sản phẩm hiện có, tồn kho, giá bán và thêm sản phẩm mới.
          </p>
        </div>
        <div className="admin-header-actions">
          <button
            type="button"
            className="btn clear-btn"
            onClick={fetchProducts}
            disabled={loading}
          >
            Làm mới
          </button>
          <Link to="/products" className="btn detail-btn">
            Xem trang cửa hàng
          </Link>
        </div>
      </div>

      {/* Thống kê tổng quan */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-label">Tổng sản phẩm</span>
          <strong className="admin-stat-value">{stats.totalCount}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Tổng tồn kho</span>
          <strong className="admin-stat-value">{stats.totalStock}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Sắp hết hàng (&le; 5)</span>
          <strong className="admin-stat-value admin-stat-value--warn">
            {stats.lowStock}
          </strong>
        </div>
      </div>

      {error && <div className="order-error">{error}</div>}
      {notice && <div className="toast-inline">{notice}</div>}

      {/* Form thêm sản phẩm mới */}
      <div className="admin-card admin-form-card">
        <h3>Thêm sản phẩm mới</h3>
        <form className="admin-add-form" onSubmit={handleCreate}>
          <div className="admin-field admin-field--grow">
            <label htmlFor="admin-name">Tên sản phẩm</label>
            <input
              id="admin-name"
              type="text"
              placeholder="Ví dụ: Giày Sneaker chạy bộ MinhShoe Pro"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-category">Danh mục</label>
            <input
              id="admin-category"
              type="text"
              placeholder="Sneaker"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-price">Giá bán (VNĐ)</label>
            <input
              id="admin-price"
              type="number"
              min={0}
              step={1000}
              placeholder="650000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="admin-field admin-field--sm">
            <label htmlFor="admin-stock">Tồn kho</label>
            <input
              id="admin-stock"
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>

          <div className="admin-field admin-field--grow">
            <label htmlFor="admin-image">Tên file / URL ảnh (tùy chọn)</label>
            <input
              id="admin-image"
              type="text"
              placeholder="sneaker-1.png hoặc https://..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn admin-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Đang thêm..." : "+ Thêm sản phẩm"}
          </button>
        </form>
      </div>

      {/* Bộ lọc + Bảng toàn bộ sản phẩm */}
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <input
              type="search"
              className="admin-search-input"
              placeholder="Tìm theo tên, ID hoặc danh mục..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <div className="admin-filter-group">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`admin-filter-chip ${
                  selectedCategory === cat ? "is-active" : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === "ALL" ? "Tất cả" : cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="status">Đang tải danh sách sản phẩm...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="status">Không tìm thấy sản phẩm nào khớp điều kiện.</p>
        ) : (
          <div className="my-orders-table-wrap">
            <table className="my-orders-table admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá</th>
                  <th>Tồn kho</th>
                  <th className="my-orders-th-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const isEditing = editingId === p.id;
                  const numPrice = parseNum(p.price, 0);
                  const numStock = parseNum(p.stock, 0);
                  const imgSrc = resolveAssetUrl(getImageRaw(p));

                  return (
                    <tr key={p.id}>
                      <td className="my-orders-id">#{p.id}</td>

                      <td>
                        {isEditing ? (
                          <input
                            type="text"
                            className="admin-inline-input"
                            value={draft.name}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, name: e.target.value }))
                            }
                          />
                        ) : (
                          <div className="cart-product-cell">
                            <img
                              src={imgSrc}
                              alt={p.name}
                              className="cart-product-thumb"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (target.dataset.fallbackApplied) return;
                                target.dataset.fallbackApplied = "1";
                                target.src = "/assets/hero.png";
                              }}
                            />
                            <Link
                              to={`/products/${p.id}`}
                              className="cart-product-name"
                            >
                              {p.name}
                            </Link>
                          </div>
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <input
                            type="text"
                            className="admin-inline-input admin-inline-input--sm"
                            value={draft.category}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                category: e.target.value,
                              }))
                            }
                          />
                        ) : (
                          <span className="admin-cat-badge">
                            {getCategoryLabel(p)}
                          </span>
                        )}
                      </td>

                      <td className="my-orders-amount">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            className="admin-inline-input admin-inline-input--sm"
                            value={draft.price}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, price: e.target.value }))
                            }
                          />
                        ) : (
                          formatPrice(numPrice)
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            className="admin-inline-input admin-inline-input--xs"
                            value={draft.stock}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, stock: e.target.value }))
                            }
                          />
                        ) : (
                          <span
                            className={`admin-stock-pill ${
                              numStock <= 5 ? "is-low" : ""
                            }`}
                          >
                            {numStock}
                          </span>
                        )}
                      </td>

                      <td className="my-orders-td-right">
                        <div className="admin-row-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="admin-action-btn admin-action-btn--save"
                                disabled={savingId === p.id}
                                onClick={() => handleSaveEdit(p.id)}
                              >
                                {savingId === p.id ? "Lưu..." : "Lưu"}
                              </button>
                              <button
                                type="button"
                                className="admin-action-btn"
                                disabled={savingId === p.id}
                                onClick={cancelEdit}
                              >
                                Hủy
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="admin-action-btn"
                                onClick={() => startEdit(p)}
                              >
                                Sửa
                              </button>
                              <button
                                type="button"
                                className="admin-action-btn admin-action-btn--danger"
                                disabled={deletingId === p.id}
                                onClick={() => handleDelete(p.id, p.name)}
                              >
                                {deletingId === p.id ? "Xóa..." : "Xóa"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
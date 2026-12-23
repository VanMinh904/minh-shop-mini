import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductsByCategory } from "../services/productService";
import ProductList from "../components/ProductList";

type PaginatedProductsPayload = {
  items?: unknown;
  data?: unknown;
};

function extractProducts(payload: unknown): Product[] {
  if (Array.isArray(payload)) {
    return payload as Product[];
  }
  if (payload && typeof payload === "object") {
    const obj = payload as PaginatedProductsPayload;
    if (Array.isArray(obj.items)) {
      return obj.items as Product[];
    }
    if (Array.isArray(obj.data)) {
      return obj.data as Product[];
    }
  }
  return [];
}

export default function CategoryPage() {
  const { name } = useParams<{ name: string }>();
  const decodedName = name ? decodeURIComponent(name).trim() : "";

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    if (!decodedName) {
      setItems([]);
      setLoading(false);
      return;
    }

    getProductsByCategory(decodedName)
      .then((data) => {
        if (!active) return;
        setItems(extractProducts(data));
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không tải được danh sách theo danh mục."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [decodedName]);

  if (loading) {
    return <p className="container status">Đang tải danh mục...</p>;
  }

  if (error) {
    return (
      <div className="container status error">
        <p>{error}</p>
        <Link to="/products" className="back-link">
          ← Tất cả sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="container category-page">
      <div className="category-header">
        <Link to="/products" className="back-link">
          ← Tất cả sản phẩm
        </Link>
      </div>

      {items.length > 0 ? (
        <ProductList
          key={decodedName}
          title={`Danh mục: ${decodedName} (${items.length})`}
          items={items}
        />
      ) : (
        <div className="empty-text">
          <p>
            Không tìm thấy sản phẩm nào trong danh mục{" "}
            <strong>{decodedName || "không xác định"}</strong>.
          </p>
          <Link to="/products" className="btn" style={{ marginTop: 12 }}>
            Xem tất cả sản phẩm
          </Link>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Banner from "../components/Banner";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";
import type { Category, ProductPage, ProductSort } from "../types/api";
import { getCategories, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";

const PAGE_LIMIT = 10;

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<ProductPage | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const keyword = searchParams.get("keyword") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const sort = (searchParams.get("sort") as ProductSort) || "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // Tải danh mục một lần
  useEffect(() => {
    let active = true;
    getCategories()
      .then((res) => {
        if (active) setCategories(res);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  // Tải danh sách sản phẩm từ API có debounce 400ms
  useEffect(() => {
    let active = true;
    setLoading(true);

    const timer = setTimeout(() => {
      getProducts({
        keyword: keyword || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        sort,
        page,
        limit: PAGE_LIMIT,
      })
        .then((res) => {
          if (!active) return;
          setData(res);
          setError("");
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(getErrorMessage(err));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [keyword, categoryId, sort, page]);

  const updateParams = (updates: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    if (resetPage) next.delete("page");
    setSearchParams(next);
  };

  return (
    <>
      <div className="home-top-bar">
        <SearchBar
          keyword={keyword}
          categoryId={categoryId}
          sort={sort}
          categories={categories}
          onKeywordChange={(v) => updateParams({ keyword: v })}
          onCategoryChange={(v) => updateParams({ categoryId: v })}
          onSortChange={(v) => updateParams({ sort: v === "newest" ? "" : v })}
        />
      </div>

      <Banner targetSectionId="products" />

      <section id="products" className="home-products-section">
        {error && <p className="container status error">{error}</p>}
        {loading && !data && (
          <p className="container status">Đang tải sản phẩm...</p>
        )}

        {data && (
          <div className={loading ? "loading-fade" : ""}>
            {data.items.length === 0 ? (
              <p className="container status">Không có sản phẩm phù hợp.</p>
            ) : (
              <>
                <ProductList title="Sản phẩm" items={data.items} />
                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  onChange={(p) =>
                    updateParams({ page: p > 1 ? String(p) : "" }, false)
                  }
                />
              </>
            )}
          </div>
        )}
      </section>
    </>
  );
}
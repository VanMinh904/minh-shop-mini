import { Link, NavLink } from "react-router";
import type { Product } from "../data/products";

type Props = {
  products: Product[];
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
};

export default function CategoryList({
  products,
  selectedCategory,
  onSelectCategory,
}: Props) {
  const categories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );

  if (categories.length === 0) return null;

  return (
    <nav className="category-list" aria-label="Danh mục giày">
      {onSelectCategory ? (
        <>
          <button
            type="button"
            className={`category-btn ${
              !selectedCategory || selectedCategory === "Tất cả" ? "active" : ""
            }`}
            onClick={() => onSelectCategory("Tất cả")}
          >
            Tất cả
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-btn ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          ))}
        </>
      ) : (
        <>
          <Link to="/" className="category-btn">
            Tất cả
          </Link>
          {categories.map((category) => (
            <NavLink
              key={category}
              to={`/category/${encodeURIComponent(category)}`}
              className={({ isActive }) =>
                `category-btn ${isActive ? "active" : ""}`
              }
            >
              {category}
            </NavLink>
          ))}
        </>
      )}
    </nav>
  );
}
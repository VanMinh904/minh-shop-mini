import type { Product } from "../data/products";

export type SortOrder = "asc" | "desc";

export type ProductFilter = {
  keyword?: string;
  category?: string;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: SortOrder;
};

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.category).filter(Boolean))];
}

export function filterProducts(
  products: Product[],
  filter: ProductFilter = {}
): Product[] {
  const { keyword = "", category, maxPrice, inStockOnly, sort } = filter;
  const kw = keyword.trim().toLowerCase();

  const result = products.filter((p) => {
    const matchKeyword =
      !kw ||
      p.name.toLowerCase().includes(kw) ||
      p.brand.toLowerCase().includes(kw) ||
      p.category.toLowerCase().includes(kw);

    const matchCategory =
      !category || category === "Tất cả" || p.category === category;
    const matchPrice = maxPrice === undefined || p.price <= maxPrice;
    const matchStock = !inStockOnly || p.stock > 0;

    return matchKeyword && matchCategory && matchPrice && matchStock;
  });

  if (sort === "asc") return [...result].sort((a, b) => a.price - b.price);
  if (sort === "desc") return [...result].sort((a, b) => b.price - a.price);
  return result;
}

export function searchByPriceRange(
  products: Product[],
  min: number,
  max: number
): Product[] {
  return products.filter((p) => p.price >= min && p.price <= max);
}

export function groupByCategory(products: Product[]): Record<string, number> {
  return products.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});
}
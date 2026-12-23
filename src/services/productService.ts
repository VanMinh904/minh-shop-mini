import { api } from "./api";
import type { Product } from "../data/products";
import type { Category, ProductPage, ProductQuery } from "../types/api";

function cleanParams(query: Record<string, unknown> = {}): Record<string, unknown> {
  const params: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params[key] = value;
    }
  }
  return params;
}

export async function getProducts(query: ProductQuery = {}): Promise<ProductPage> {
  const res = await api.get<ProductPage>("/products", {
    params: cleanParams(query as Record<string, unknown>),
  });
  return res.data;
}

export async function getProductById(id: number): Promise<Product> {
  const res = await api.get<Product>(`/products/${id}`);
  return res.data;
}

export async function getCategories(): Promise<Category[]> {
  const res = await api.get<Category[]>("/categories");
  return res.data;
}

export async function getProductsByCategory(
  categoryId: number | string,
  query: Omit<ProductQuery, "categoryId"> = {}
): Promise<ProductPage> {
  const numericId = Number(categoryId);
  return getProducts({
    ...query,
    ...(Number.isFinite(numericId) && numericId > 0
      ? { categoryId: numericId }
      : { category: String(categoryId) }),
  });
}
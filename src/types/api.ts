import type { Product } from "../data/products";

export type Category = {
  id: number;
  name: string;
};

export type ProductSort = "newest" | "price_asc" | "price_desc";

export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
};

export type OrderInput = {
  customerName: string;
  phone: string;
  address: string;
  items: { productId: number; quantity: number }[];
};

export type Order = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  total: number;
  status: string;
  createdAt: string;
  items: { productId: number; name: string; quantity: number; unitPrice: number }[];
};
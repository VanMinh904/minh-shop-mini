import { createContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "../data/products";
import {
  addToCart,
  calcTotal,
  countItems,
  removeFromCart,
  updateQuantity,
  type CartItem,
} from "../utils/cart";

export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number, size?: number | string) => void;
  changeQuantity: (
    productId: number,
    quantity: number,
    size: number | string
  ) => void;
  remove: (productId: number, size?: number | string) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "shopmini-cart";

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),
    add: (product, quantity = 1, size = "default") =>
      setItems((prev) => addToCart(prev, product, size, quantity)),
    changeQuantity: (productId, quantity, size) =>
      setItems((prev) => updateQuantity(prev, productId, size, quantity)),
    remove: (productId, size) =>
      setItems((prev) => removeFromCart(prev, productId, size)),
    clear: () => setItems([]),
  };

  return <CartContext value={value}>{children}</CartContext>;
}
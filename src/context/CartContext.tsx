import { createContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "../data/products";
import {
  addToCart as addItemToStorage,
  CART_UPDATED_EVENT,
  clearCart as clearStorageCart,
  getCart,
  getCartCount,
  getCartTotal,
  removeFromCart as removeItemFromStorage,
  updateCartQuantity,
  type CartItem,
} from "../utils/cart";
import { resolveProductImage } from "../utils/image";

export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number, size?: number | string) => void;
  changeQuantity: (
    productId: number,
    quantity: number,
    size?: number | string
  ) => void;
  remove: (productId: number, size?: number | string) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

type ProductImageFields = {
  image?: string | null;
  imageUrl?: string | null;
  image_url?: string | null;
};

function extractResolvedImage(product: Product): string {
  const fields = product as Product & ProductImageFields;
  const candidates = [fields.imageUrl, fields.image_url, fields.image];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim() !== "") {
      return resolveProductImage(candidate);
    }
  }

  return resolveProductImage(undefined);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => getCart());

  useEffect(() => {
    const sync = () => setItems(getCart());
    window.addEventListener("storage", sync);
    window.addEventListener(CART_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CART_UPDATED_EVENT, sync);
    };
  }, []);

  const value: CartContextValue = {
    items,
    count: getCartCount(items),
    total: getCartTotal(items),
    add: (product, quantity = 1, size) => {
      const numericId = Number(product.id);
      const cleanName = String(product.name || "").trim();
      const formattedName =
        size !== undefined && size !== null && String(size).trim() !== ""
          ? `${cleanName} (Size ${size})`
          : cleanName;

      const resolvedImageUrl = extractResolvedImage(product);

      const next = addItemToStorage(
        {
          productId: numericId,
          name: formattedName,
          price: Number(product.price ?? 0),
          stock: Number(product.stock ?? 0),
          imageUrl: resolvedImageUrl,
        },
        quantity
      );
      setItems(next);
    },
    changeQuantity: (productId, quantity) => {
      const next = updateCartQuantity(Number(productId), quantity);
      setItems(next);
    },
    remove: (productId) => {
      const next = removeItemFromStorage(Number(productId));
      setItems(next);
    },
    clear: () => {
      const next = clearStorageCart();
      setItems(next);
    },
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}
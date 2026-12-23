export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  stock?: number;
  imageUrl?: string;
}

const CART_STORAGE_KEY = "minh_shop_mini_cart";
export const CART_UPDATED_EVENT = "minh-shop-mini:cart-updated";

function notifyCartUpdated(items: CartItem[]): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<CartItem[]>(CART_UPDATED_EVENT, { detail: items })
    );
  }
}

function normalizeCartItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;

  const productId = Number(item.productId ?? item.id);
  if (Number.isNaN(productId) || productId <= 0) return null;

  const name = String(item.name ?? "").trim();
  if (!name) return null;

  const price = Number(item.price ?? 0);
  const quantity = Math.max(1, Math.floor(Number(item.quantity ?? 1) || 1));
  const stock =
    item.stock !== undefined && item.stock !== null && !Number.isNaN(Number(item.stock))
      ? Math.max(0, Number(item.stock))
      : undefined;

  const rawImg =
    typeof item.imageUrl === "string" && item.imageUrl.trim()
      ? item.imageUrl.trim()
      : typeof item.image_url === "string" && item.image_url.trim()
      ? item.image_url.trim()
      : typeof item.image === "string" && item.image.trim()
      ? item.image.trim()
      : undefined;

  return {
    productId,
    name,
    price: Number.isNaN(price) ? 0 : price,
    quantity,
    ...(stock !== undefined ? { stock } : {}),
    ...(rawImg ? { imageUrl: rawImg } : {}),
  };
}

export function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeCartItem)
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  notifyCartUpdated(items);
}

export function addToCart(
  item: Omit<CartItem, "quantity">,
  qty = 1
): CartItem[] {
  const normalizedIncoming = normalizeCartItem({ ...item, quantity: qty });
  if (!normalizedIncoming) return getCart();

  const current = getCart();
  const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
  const idx = current.findIndex(
    (i) => Number(i.productId) === normalizedIncoming.productId
  );

  if (idx >= 0) {
    const existing = current[idx];
    const nextStock = normalizedIncoming.stock ?? existing.stock;
    const maxQty = nextStock !== undefined ? nextStock : Infinity;
    const mergedQuantity = Math.min(existing.quantity + safeQty, maxQty);

    current[idx] = {
      ...existing,
      name: normalizedIncoming.name || existing.name,
      price: normalizedIncoming.price || existing.price,
      quantity: Math.max(1, mergedQuantity),
      ...(nextStock !== undefined ? { stock: nextStock } : {}),
      imageUrl: normalizedIncoming.imageUrl || existing.imageUrl,
    };
  } else {
    const maxQty =
      normalizedIncoming.stock !== undefined ? normalizedIncoming.stock : Infinity;
    current.push({
      ...normalizedIncoming,
      quantity: Math.min(safeQty, maxQty),
    });
  }

  saveCart(current);
  return current;
}

export function updateCartQuantity(
  productId: number,
  quantity: number
): CartItem[] {
  const targetId = Number(productId);
  const current = getCart();
  const next =
    quantity <= 0
      ? current.filter((i) => Number(i.productId) !== targetId)
      : current.map((i) => {
          if (Number(i.productId) !== targetId) return i;
          const maxQty = i.stock !== undefined ? i.stock : Infinity;
          return {
            ...i,
            quantity: Math.min(Math.max(1, Math.floor(quantity)), maxQty),
          };
        });

  saveCart(next);
  return next;
}

export function removeFromCart(productId: number): CartItem[] {
  const targetId = Number(productId);
  const next = getCart().filter((i) => Number(i.productId) !== targetId);
  saveCart(next);
  return next;
}

export function clearCart(): CartItem[] {
  localStorage.removeItem(CART_STORAGE_KEY);
  notifyCartUpdated([]);
  return [];
}

export function getCartTotal(items: CartItem[] = getCart()): number {
  return items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );
}

export function getCartCount(items: CartItem[] = getCart()): number {
  return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}
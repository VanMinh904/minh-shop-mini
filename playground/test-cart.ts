// Chạy: npx tsx playground/test-cart.ts (hoặc node --experimental-strip-types playground/test-cart.ts)

// Polyfill đơn giản cho localStorage khi chạy trên Node CLI
if (typeof globalThis.localStorage === "undefined") {
  const store = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    get length() {
      return store.size;
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
  };
}

import { products } from "../src/data/products.ts";
import {
  addToCart,
  clearCart,
  updateCartQuantity,
  removeFromCart,
  getCartCount,
  getCartTotal,
  type CartItem,
} from "../src/utils/cart.ts";
import { formatPrice } from "../src/utils/format.ts";
import {
  filterProducts,
  getCategories,
  searchByPriceRange,
  groupByCategory,
} from "../src/utils/product.ts";

clearCart();

const firstShoe = products[0];
const fourthShoe = products[3] ?? products[0];
const defaultSize = firstShoe.sizes?.[0] ?? 40;
const fourthSize = fourthShoe.sizes?.[0] ?? 41;

const toCartPayload = (
  product: (typeof products)[number],
  size: number | string
): Omit<CartItem, "quantity"> => {
  const anyProd = product as typeof product & {
    image_url?: string;
    imageUrl?: string;
  };
  return {
    productId: Number(product.id),
    name: `${product.name} (Size ${size})`,
    price: Number(product.price),
    stock: Number(product.stock ?? 99),
    imageUrl: anyProd.image_url ?? anyProd.imageUrl ?? product.image,
  };
};

// Đôi 1: thêm 1 rồi thêm tiếp 2 -> tổng 3
addToCart(toCartPayload(firstShoe, defaultSize), 1);
let cart: CartItem[] = addToCart(toCartPayload(firstShoe, defaultSize), 2);
// Đôi 4: thêm 1
cart = addToCart(toCartPayload(fourthShoe, fourthSize), 1);

console.log("Số đôi trong giỏ:", getCartCount(cart));
console.log("Tổng tiền giỏ hàng:", formatPrice(getCartTotal(cart)));

cart = updateCartQuantity(Number(firstShoe.id), 1);
cart = removeFromCart(Number(fourthShoe.id));

console.log(
  "Giỏ sau cập nhật & xóa:",
  cart.map((i) => `${i.name} x${i.quantity}`)
);

console.log("Danh mục giày:", getCategories(products));
console.log("Số mẫu giày theo danh mục:", groupByCategory(products));

const sampleCategory = getCategories(products)[0];
console.log(
  `Danh mục '${sampleCategory}', giá tăng dần:`,
  filterProducts(products, { category: sampleCategory, sort: "asc" }).map(
    (p) => `${p.name} (${formatPrice(p.price)})`
  )
);

console.log(
  "Tìm 'nike', tối đa 3.000.000 đ:",
  filterProducts(products, { keyword: "nike", maxPrice: 3000000 }).map(
    (p) => p.name
  )
);

const midRangeShoes = searchByPriceRange(products, 1500000, 3000000);
console.log(
  "Giày khoảng 1.500.000 đ - 3.000.000 đ:",
  midRangeShoes.map((p) => `${p.name} (${formatPrice(p.price)})`)
);
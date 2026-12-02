import { useState } from "react";
import Header from "./components/Header";
import Banner from "./components/Banner";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import ProductDetailModal from "./components/ProductDetailModal";
import CartPanel from "./components/CartPanel";
import Footer from "./components/Footer";
import {
  getProductSizeStockMap,
  products,
  type Product,
} from "./data/products";
import {
  filterProducts,
  getCategories,
  type SortOrder,
} from "./utils/product";
import {
  addToCart,
  countItems,
  removeFromCart,
  updateQuantity,
  type CartItem,
} from "./utils/cart";
import "./App.css";

function App() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string>("");

  // Tính tồn kho còn lại theo từng size (không làm đổi products gốc)
  const availableProducts = products.map((p) => {
    const baseSizeMap = getProductSizeStockMap(p);
    const nextSizeStock: Record<number, number> = {};
    let remainingTotal = 0;

    p.sizes.forEach((sz) => {
      const inCartForSize = cart
        .filter((item) => item.product.id === p.id && item.size === sz)
        .reduce((sum, item) => sum + item.quantity, 0);

      const left = Math.max(0, (baseSizeMap[sz] ?? 0) - inCartForSize);
      nextSizeStock[sz] = left;
      remainingTotal += left;
    });

    return {
      ...p,
      stock: remainingTotal,
      sizeStock: nextSizeStock,
    };
  });

  const categories = getCategories(products);

  const filteredProducts = filterProducts(availableProducts, {
    category: selectedCategory || undefined,
    keyword: searchTerm,
    sort: sortOrder === "" ? undefined : sortOrder,
  }).filter((p) => (inStockOnly ? p.stock > 0 : true));

  const lowStockProducts = availableProducts.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  const selectedProduct =
    availableProducts.find((p) => p.id === selectedProductId) ?? null;

  const availableStocks: Record<number, number> = {};
  availableProducts.forEach((p) => {
    availableStocks[p.id] = p.stock;
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2200);
  };

  const handleAddToCart = (product: Product, size?: number) => {
    const currentItem = availableProducts.find((p) => p.id === product.id);
    if (!currentItem) return;

    const sizeMap = getProductSizeStockMap(currentItem);
    const chosenSize =
      size && (sizeMap[size] ?? 0) > 0
        ? size
        : currentItem.sizes.find((s) => (sizeMap[s] ?? 0) > 0);

    if (chosenSize === undefined || (sizeMap[chosenSize] ?? 0) <= 0) return;

    setCart((prev) => addToCart(prev, product, chosenSize, 1));
    showToast(`Đã thêm ${product.name} (Size ${chosenSize}) vào giỏ`);
  };

  const handleUpdateQty = (productId: number, size: number, delta: number) => {
    const currentItem = availableProducts.find((p) => p.id === productId);
    if (!currentItem) return;

    const sizeMap = getProductSizeStockMap(currentItem);
    const leftForSize = sizeMap[size] ?? 0;

    if (delta > 0 && leftForSize < delta) return;

    setCart((prev) => {
      const target = prev.find(
        (item) => item.product.id === productId && item.size === size
      );
      if (!target) return prev;

      return updateQuantity(prev, productId, size, target.quantity + delta);
    });
  };

  const handleRemoveItem = (productId: number, size: number) => {
    setCart((prev) => removeFromCart(prev, productId, size));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleCheckout = () => {
    alert("Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại MinhShoeStore.");
    setCart([]);
    setIsCartOpen(false);
  };

  const totalCount = countItems(cart);

  return (
    <>
      <Header
        cartCount={totalCount}
        onCartClick={() => setIsCartOpen((prev) => !prev)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <Banner />

      <main className="container" id="products">
        <SearchBar
          keyword={searchTerm}
          category={selectedCategory}
          sort={sortOrder}
          inStockOnly={inStockOnly}
          categories={categories}
          onKeywordChange={setSearchTerm}
          onCategoryChange={setSelectedCategory}
          onSortChange={setSortOrder}
          onInStockOnlyChange={setInStockOnly}
        />

        <section>
          <ProductList
            title={`Danh sách giày (${filteredProducts.length})`}
            items={filteredProducts}
            onAdd={(product) => handleAddToCart(product)}
            onAddToCart={handleAddToCart}
            onViewDetail={(product) => setSelectedProductId(product.id)}
          />
        </section>

        {lowStockProducts.length > 0 && (
          <section>
            <ProductList
              title={`Sản phẩm sắp hết hàng (${lowStockProducts.length})`}
              items={lowStockProducts}
              onAdd={(product) => handleAddToCart(product)}
              onAddToCart={handleAddToCart}
              onViewDetail={(product) => setSelectedProductId(product.id)}
            />
          </section>
        )}
      </main>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
      />

      <CartPanel
        isOpen={isCartOpen}
        items={cart}
        availableStocks={availableStocks}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClear={handleClearCart}
        onCheckout={handleCheckout}
      />

      {toastMessage && <div className="toast-notice">{toastMessage}</div>}

      <Footer />
    </>
  );
}

export default App;
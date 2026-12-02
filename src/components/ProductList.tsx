import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  onAdd?: (product: Product, size?: number) => void;
  onAddToCart?: (product: Product, size: number) => void;
  onViewDetail?: (product: Product) => void;
};

export default function ProductList({
  title,
  items,
  onAdd,
  onAddToCart,
  onViewDetail,
}: Props) {
  return (
    <>
      <h2 className="section-title">{title}</h2>

      {items.length === 0 ? (
        <p className="empty-text">Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <div className="product-grid">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={onAdd}
              onAddToCart={onAddToCart}
              onViewDetail={onViewDetail}
            />
          ))}
        </div>
      )}
    </>
  );
}
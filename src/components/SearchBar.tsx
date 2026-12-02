import type { SortOrder } from "../utils/product";

type Props = {
  keyword: string;
  category: string;
  sort: SortOrder | "";
  inStockOnly?: boolean;
  categories: string[];
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
  onInStockOnlyChange?: (checked: boolean) => void;
};

export default function SearchBar(props: Props) {
  return (
    <div className="search-bar">
      <input
        type="text"
        className="search-keyword-input"
        placeholder="Tìm tên giày, hãng (Nike, Adidas...)"
        value={props.keyword}
        onChange={(e) => props.onKeywordChange(e.target.value)}
      />

      <select
        className="search-select"
        value={props.category}
        onChange={(e) => props.onCategoryChange(e.target.value)}
      >
        <option value="">Tất cả danh mục</option>
        {props.categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        className="search-select"
        value={props.sort}
        onChange={(e) => props.onSortChange(e.target.value as SortOrder | "")}
      >
        <option value="">Sắp xếp mặc định</option>
        <option value="asc">Giá tăng dần</option>
        <option value="desc">Giá giảm dần</option>
      </select>

      {props.inStockOnly !== undefined && props.onInStockOnlyChange && (
        <label
          className={`stock-pill ${props.inStockOnly ? "is-checked" : ""}`}
        >
          <input
            type="checkbox"
            className="stock-checkbox"
            checked={props.inStockOnly}
            onChange={(e) => props.onInStockOnlyChange?.(e.target.checked)}
          />
          <span>Chỉ hiện sản phẩm còn hàng</span>
        </label>
      )}
    </div>
  );
}
import type { SortOrder } from "../utils/product";

type Props = {
  keyword: string;
  category: string;
  sort: SortOrder | "";
  inStockOnly: boolean;
  categories: string[];
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
  onInStockOnlyChange: (value: boolean) => void;
  onReset?: () => void;
};

export default function SearchBar(props: Props) {
  const hasFilter =
    Boolean(props.keyword.trim()) ||
    Boolean(props.category) ||
    Boolean(props.sort) ||
    Boolean(props.inStockOnly);

  const handleReset = () => {
    if (props.onReset) {
      props.onReset();
      return;
    }
    props.onKeywordChange("");
    props.onCategoryChange("");
    props.onSortChange("");
    props.onInStockOnlyChange(false);
  };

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

      <label
        className={`stock-pill ${props.inStockOnly ? "is-checked" : ""}`}
      >
        <input
          type="checkbox"
          className="stock-checkbox"
          checked={props.inStockOnly}
          onChange={(e) => props.onInStockOnlyChange(e.target.checked)}
        />
        <span>Chỉ hiện sản phẩm còn hàng</span>
      </label>

      {hasFilter && (
        <button
          type="button"
          className="btn reset-btn"
          onClick={handleReset}
        >
          Xóa lọc
        </button>
      )}
    </div>
  );
}
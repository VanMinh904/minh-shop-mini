type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const currentPage = Math.min(Math.max(1, page), totalPages);
  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="pagination-wrap">
      <nav className="pagination" aria-label="Phân trang sản phẩm">
        <button
          type="button"
          className="page-btn page-nav-btn"
          disabled={currentPage <= 1}
          onClick={() => onChange(currentPage - 1)}
        >
          ← Trước
        </button>

        <span className="page-indicator">
          Trang {currentPage}/{totalPages}
        </span>

        <div className="page-numbers">
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              className={`page-btn ${p === currentPage ? "active" : ""}`}
              aria-current={p === currentPage ? "page" : undefined}
              onClick={() => onChange(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="page-btn page-nav-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onChange(currentPage + 1)}
        >
          Sau →
        </button>
      </nav>
    </div>
  );
}
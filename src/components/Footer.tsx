import { Link } from "react-router";

const QUICK_CATEGORIES = [
  "Sneaker",
  "Giày chạy bộ",
  "Giày tây",
  "Tất / Vớ",
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div className="footer-col">
          <Link to="/" className="logo">
            Minh<span>ShoeStore</span>
          </Link>
          <p className="footer-desc">
            Cửa hàng giày thể thao, sneaker và giày da chính hãng cho mọi nhu
            cầu di chuyển hằng ngày. Đổi size miễn phí trong 7 ngày.
          </p>
          <p className="footer-meta">
            Giờ mở cửa: 08:00 – 22:00 (Thứ 2 – Chủ Nhật)
          </p>
        </div>

        <div className="footer-col">
          <h4>Điều hướng</h4>
          <ul className="footer-links">
            <li>
              <Link to="/">Trang chủ</Link>
            </li>
            <li>
              <Link to="/cart">Giỏ hàng</Link>
            </li>
            <li>
              <Link to="/about">Giới thiệu &amp; Chính sách</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Danh mục nổi bật</h4>
          <ul className="footer-links">
            {QUICK_CATEGORIES.map((category) => (
              <li key={category}>
                <Link to={`/category/${encodeURIComponent(category)}`}>
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Liên hệ hỗ trợ</h4>
          <p>Hotline: 1900 0000</p>
          <p>Email: hotro@minhshoestore.vn</p>
          <p>Địa chỉ: TP. Hồ Chí Minh &amp; Bình Dương</p>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          © {year} MinhShoeStore · Bài tập môn Công nghệ lập trình hiện đại
        </p>
      </div>
    </footer>
  );
}
type AboutPageProps = {
  onNavigate?: (path: string) => void;
};

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="about-page">
      <section className="about-hero">
        <span className="about-eyebrow">VỀ MINHSHOESTORE</span>
        <h1>Chuẩn mực chuyển động trên từng bước chân</h1>
        <p className="about-lead">
          MinhShoeStore được xây dựng với mong muốn mang đến một không gian mua sắm giày dép
          chính hãng minh bạch, đề cao sự vừa vặn, độ bền bỉ và tinh thần thể thao bền vững —
          để mỗi hành trình từ đường chạy, sân tập đến nhịp sống hằng ngày đều trọn vẹn và tự tin.
        </p>
        <div className="about-hero-actions">
          <a href="/" className="btn" onClick={(e) => handleNav(e, "/")}>
            Khám phá bộ sưu tập
          </a>
          <a
            href="/cart"
            className="btn about-secondary-btn"
            onClick={(e) => handleNav(e, "/cart")}
          >
            Xem giỏ hàng
          </a>
        </div>
      </section>

      <section className="about-section">
        <div className="about-section-head">
          <h2>Triết lý &amp; Tinh thần của chúng tôi</h2>
          <p>
            Với chúng tôi, một đôi giày tốt không chỉ nằm ở kiểu dáng hay tên tuổi thương hiệu,
            mà ở cảm giác nâng đỡ tin cậy khi bạn tăng tốc, đứng lâu hay bước vào những dịp quan trọng.
          </p>
        </div>

        <div className="about-grid">
          <article className="about-card">
            <span className="about-card-tag">01 / CHÍNH HÃNG</span>
            <h3>Cam kết nguồn gốc rõ ràng</h3>
            <p>
              Từng mẫu giày được tuyển chọn kỹ lưỡng với thông tin danh mục, thương hiệu, size và
              tình trạng tồn kho minh bạch, giúp khách hàng an tâm tuyệt đối khi lựa chọn.
            </p>
          </article>

          <article className="about-card">
            <span className="about-card-tag">02 / HIỆU NĂNG &amp; PHONG CÁCH</span>
            <h3>Đa dạng cho mọi nhịp sống</h3>
            <p>
              Từ sneaker năng động, giày chạy bộ hỗ trợ chuyển động đến những thiết kế giày tây
              chỉn chu, danh mục được sắp xếp rõ ràng để bạn dễ dàng tìm đúng đôi giày cho từng mục đích.
            </p>
          </article>

          <article className="about-card">
            <span className="about-card-tag">03 / TRẢI NGHIỆM TẬN TÂM</span>
            <h3>Lịch sự, rõ ràng và đồng hành</h3>
            <p>
              Chúng tôi trân trọng từng trải nghiệm mua sắm của bạn — từ khâu lọc size, kiểm tra
              tồn kho đến chính sách đổi size miễn phí tận nhà trong 7 ngày.
            </p>
          </article>
        </div>
      </section>

      <section className="about-section about-standards">
        <div className="about-standards-box">
          <div>
            <span className="about-eyebrow">CAM KẾT DỊCH VỤ</span>
            <h2>An tâm từ lúc chọn size đến khi lên chân</h2>
            <p>
              Chúng tôi hiểu rằng cảm giác mang giày phụ thuộc rất nhiều vào form chân và cường độ
              vận động. Vì vậy, mọi quy trình đều hướng tới sự thuận tiện và tôn trọng thời gian của bạn.
            </p>
          </div>

          <ul className="about-checklist">
            <li>
              <strong>Cam kết chính hãng 100%:</strong> Tuyển chọn sản phẩm rõ ràng, cập nhật trạng thái
              còn hàng / hết hàng theo từng size.
            </li>
            <li>
              <strong>Đổi size miễn phí tận nhà trong 7 ngày:</strong> Linh hoạt hỗ trợ đổi size nếu đôi
              giày chưa thật sự vừa vặn với bàn chân của bạn.
            </li>
            <li>
              <strong>Tra cứu nhanh chóng &amp; trực quan:</strong> Dễ dàng tìm theo tên, hãng, danh mục,
              mức giá hoặc lọc nhanh sản phẩm còn hàng.
            </li>
          </ul>
        </div>
      </section>

      <section className="about-closing">
        <h2>Sẵn sàng cho chặng đường tiếp theo cùng bạn</h2>
        <p>
          Cảm ơn bạn đã tin tưởng và ghé thăm MinhShoeStore. Chúc bạn luôn giữ vững nhịp bước khỏe
          khoắn, năng lượng và phong độ trên mọi cung đường.
        </p>
        <a href="/" className="btn" onClick={(e) => handleNav(e, "/")}>
          Quay về trang chủ
        </a>
      </section>
    </div>
  );
}
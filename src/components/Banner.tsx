import { useState } from "react";
import { Link } from "react-router";

const HERO_IMAGE = "/assets/hero.png";

type Props = {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  targetSectionId?: string;
};

export default function Banner({
  title = "Bộ Sưu Tập Giày Chính Hãng 2026",
  subtitle = "Sneaker, Giày chạy bộ & Giày tây tuyển chọn · Giảm đến 30% · Đổi size miễn phí tận nhà trong 7 ngày.",
  ctaText = "Mua Ngay",
  targetSectionId = "products",
}: Props) {
  const [heroSrc, setHeroSrc] = useState(HERO_IMAGE);

  const handleShopNow = () => {
    const productSection = document.getElementById(targetSectionId);
    if (productSection) {
      productSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="banner" id="top" aria-label="Banner bộ sưu tập giày">
      <img
        src={heroSrc}
        alt=""
        aria-hidden="true"
        className="banner-bg-img"
        onError={() => {
          setHeroSrc((prev) => (prev === HERO_IMAGE ? encodeURI(HERO_IMAGE) : prev));
        }}
      />
      <div className="banner-glow" aria-hidden="true" />
      <div className="container banner-inner">
        <span className="banner-tag">🔥 ƯU ĐÃI ĐỘC QUYỀN · GIẢM ĐẾN 30%</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <div className="banner-actions">
          <button
            type="button"
            className="btn banner-btn"
            onClick={handleShopNow}
          >
            {ctaText} →
          </button>
          <Link to="/about" className="banner-note">
            ✓ Cam kết chính hãng 100%
          </Link>
        </div>
      </div>
    </section>
  );
}
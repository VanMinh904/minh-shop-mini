type Props = {
  cartCount: number;
  onCartClick?: () => void;
  onOpenCart?: () => void;
};

export default function Header({ cartCount, onCartClick, onOpenCart }: Props) {
  const handleCartClick = () => {
    if (onCartClick) {
      onCartClick();
    } else if (onOpenCart) {
      onOpenCart();
    }
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <a href="#top" className="logo">
          Minh<span>ShoeStore</span>
        </a>

        <nav className="nav">
          <a href="#top">Trang chủ</a>
          <a href="#products">Sản phẩm</a>
          <a href="#contact">Liên hệ</a>
        </nav>

        <button type="button" className="cart-btn" onClick={handleCartClick}>
          🛒 Giỏ hàng ({cartCount})
        </button>
      </div>
    </header>
  );
}
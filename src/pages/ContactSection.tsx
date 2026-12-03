import { useState } from "react";

export default function ContactSection() {
  const [name, setName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [topic, setTopic] = useState("Tư vấn chọn size");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !emailOrPhone.trim() || !message.trim()) return;
    setSubmitted(true);
    setName("");
    setEmailOrPhone("");
    setMessage("");
  };

  return (
    <section id="contact" className="about-section contact-section">
      <div className="about-section-head">
        <span className="about-eyebrow">LIÊN HỆ HỖ TRỢ</span>
        <h2>Kết nối cùng MinhShoeStore</h2>
        <p>
          Cần tư vấn chọn size theo form chân, kiểm tra tình trạng tồn kho hoặc hỗ trợ
          đổi size trong 7 ngày, đội ngũ luôn sẵn sàng phản hồi tận tình.
        </p>
      </div>

      <div className="contact-layout">
        <div className="contact-info-card">
          <h3>Thông tin hỗ trợ</h3>
          <ul className="contact-info-list">
            <li>
              <strong>Hotline / Zalo:</strong> 0909 123 456
            </li>
            <li>
              <strong>Email:</strong> support@minhshoestore.vn
            </li>
            <li>
              <strong>Khu vực hoạt động:</strong> TP. Hồ Chí Minh &amp; Bình Dương
            </li>
            <li>
              <strong>Giờ hỗ trợ:</strong> 08:30 – 21:30 (Thứ 2 – Chủ nhật)
            </li>
          </ul>
          <p className="contact-note">
            Hỗ trợ đổi size miễn phí tận nhà trong vòng 7 ngày kể từ khi nhận hàng với sản
            phẩm còn nguyên tem, hộp và chưa qua sử dụng.
          </p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          {submitted && (
            <div className="order-success">
              Cảm ơn bạn đã gửi liên hệ. MinhShoeStore đã ghi nhận lời nhắn và sẽ phản hồi
              trong thời gian sớm nhất.
            </div>
          )}

          <div className="contact-field">
            <label htmlFor="contact-name">Họ và tên</label>
            <input
              id="contact-name"
              type="text"
              placeholder="Nhập họ và tên của bạn"
              value={name}
              onChange={(e) => {
                setSubmitted(false);
                setName(e.target.value);
              }}
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-info">Email hoặc Số điện thoại</label>
            <input
              id="contact-info"
              type="text"
              placeholder="Ví dụ: 09xx xxx xxx hoặc email@domain.com"
              value={emailOrPhone}
              onChange={(e) => {
                setSubmitted(false);
                setEmailOrPhone(e.target.value);
              }}
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-topic">Chủ đề hỗ trợ</label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="Tư vấn chọn size">Tư vấn chọn size</option>
              <option value="Kiểm tra tồn kho">Kiểm tra tồn kho</option>
              <option value="Đổi size / Hỗ trợ đơn hàng">Đổi size / Hỗ trợ đơn hàng</option>
              <option value="Hợp tác / Khác">Hợp tác / Khác</option>
            </select>
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message">Nội dung cần hỗ trợ</label>
            <textarea
              id="contact-message"
              rows={4}
              placeholder="Nhập mẫu giày, size mong muốn hoặc câu hỏi của bạn..."
              value={message}
              onChange={(e) => {
                setSubmitted(false);
                setMessage(e.target.value);
              }}
              required
            />
          </div>

          <button type="submit" className="btn">
            Gửi yêu cầu liên hệ
          </button>
        </form>
      </div>
    </section>
  );
}
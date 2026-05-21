import { Link } from 'react-router-dom';

/*
  TRANG SUPPORT BƯỚC 4:
  - Không import ảnh.
  - Không dùng themify icon.
  - Dùng text card + CTA để giữ giao diện đồng nhất với project hiện tại.
*/

const supportFaqs = [
  {
    question: 'Tôi có cần đăng nhập mới đặt được món không?',
    answer: 'Có. Theo luồng nghiệp vụ hiện tại, khách có thể xem Home, Offers và Menu public, nhưng muốn checkout thì phải đăng nhập và có địa chỉ giao hàng hợp lệ.',
  },
  {
    question: 'ETA được tính như thế nào?',
    answer: 'ETA phụ thuộc địa chỉ giao hàng. Khi đổi địa chỉ ở menu ordering page, hệ thống mock sẽ refresh lại ETA hiển thị ở chip Delivery Address.',
  },
  {
    question: 'Tôi có thể theo dõi đơn mà không cần vào My Account không?',
    answer: 'Có. Mi có thể vào Track My Order hoặc Guest Order để tra cứu bằng mã đơn và số điện thoại.',
  },
  {
    question: 'Có thể lưu nhiều địa chỉ không?',
    answer: 'Có. Address Book cho phép thêm, sửa và đặt địa chỉ mặc định. Địa chỉ mặc định sẽ được dùng cho đơn hàng mới.',
  },
];

export function DeliverySupportPage() {
  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-account-content__header">
          <div>
            <p className="delivery-page-shell__eyebrow">Support</p>
            <h1>Need help with your order?</h1>
            <p className="delivery-placeholder-page__description">
              Trang support public này gom lại các FAQ cốt lõi, kênh liên hệ và đường dẫn chính để khách không bị lạc flow.
            </p>
          </div>
        </div>

        <div className="delivery-support-grid">
          <section className="delivery-summary-card">
            <p className="delivery-summary-card__label">Contact options</p>
            <h3>Customer support</h3>
            <div className="delivery-support-list">
              <div>
                <strong>Hotline</strong>
                <span>1900 6868 • 07:00 - 22:00</span>
              </div>
              <div>
                <strong>Email</strong>
                <span>support@vnlfastfood.vn</span>
              </div>
              <div>
                <strong>Store support</strong>
                <span>Chat với bộ phận vận hành khi đơn đang được xử lý.</span>
              </div>
            </div>
          </section>

          <section className="delivery-summary-card">
            <p className="delivery-summary-card__label">Quick actions</p>
            <h3>Most-used actions</h3>
            <div className="delivery-support-actions">
              <Link className="delivery-primary-button" to="/delivery/track-order">Track my order</Link>
              <Link className="delivery-secondary-button" to="/delivery/guest-order">Guest order support</Link>
              <Link className="delivery-secondary-button" to="/delivery/menu">Browse public menu</Link>
            </div>
          </section>
        </div>

        <section className="delivery-summary-card delivery-support-faq">
          <p className="delivery-summary-card__label">FAQ</p>
          <h3>Frequently asked questions</h3>
          <div className="delivery-support-faq__list">
            {supportFaqs.map((item) => (
              <article key={item.question} className="delivery-support-faq__item">
                <strong>{item.question}</strong>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

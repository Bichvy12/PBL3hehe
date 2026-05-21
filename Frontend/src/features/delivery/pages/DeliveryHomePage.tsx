import { Link, useNavigate } from 'react-router-dom';
import { deliveryOffers } from '../data';
import { getDeliveryCurrentUser, useDeliveryStore } from '../store/deliveryStore';
import './delivery-home-page.css';

/*
  ẢNH CẦN CHUẨN BỊ:
  - Không import ảnh trực tiếp trong component này.
  - Ảnh đang dùng bằng đường dẫn public:
    /public/images/delivery/combo1.jpg
    /public/images/delivery/processDelivery.jpg
    /public/images/delivery/app.jpg
  - Ảnh promo nhỏ lấy từ mock data deliveryOffers.
  - Bước 6 không dùng themify icon. Các icon đang dùng emoji/text để tránh thêm dependency mới.
*/

const promoCards = deliveryOffers.slice(0, 3).map((offer) => ({
  title: offer.title,
  text: offer.summary,
  image: offer.image,
  cta: offer.ctaLabel,
  href: offer.ctaHref,
}));

const workSteps = [
  {
    title: 'Chọn địa chỉ',
    text: 'Nhập địa chỉ để hệ thống gợi ý cửa hàng và phạm vi giao hàng.',
  },
  {
    title: 'Chọn món ăn',
    text: 'Duyệt menu, combo và các món nổi bật của VNL FastFood.',
  },
  {
    title: 'Xác nhận đơn',
    text: 'Kiểm tra món, giá tiền và thông tin giao nhận trước khi đặt.',
  },
  {
    title: 'Tài xế giao đến',
    text: 'Theo dõi đơn hàng và nhận món nhanh tại địa chỉ của bạn.',
  },
];

export function DeliveryHomePage() {
  const navigate = useNavigate();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const openSignInModal = useDeliveryStore((state) => state.openSignInModal);
  const signIn = useDeliveryStore((state) => state.signIn);
  const signInError = useDeliveryStore((state) => state.signInError);
  const clearSignInError = useDeliveryStore((state) => state.clearSignInError);

  const handleInlineSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const ok = await signIn(String(formData.get('email') ?? ''), String(formData.get('password') ?? ''));
    if (ok) navigate('/delivery/home');
  };

  return (
    <div className="delivery-home-page">
      <main className="delivery-home-page__main">
        <div className="delivery-home-page__container">
          <section className="delivery-home-page__hero">
            <div className="delivery-home-page__hero-banner">
              <img src="/images/delivery/combo1.jpg" alt="VNL FastFood delivery hero" />

              <div className="delivery-home-page__hero-content">
                <div className="delivery-home-page__hero-badge">HOT DEAL</div>
                <h1 className="delivery-home-page__hero-title">Hot deals delivered fast</h1>
                <p className="delivery-home-page__hero-text">
                  Khám phá combo nổi bật, gà rán, burger, món ăn bán chạy và ưu đãi giao hàng dành riêng cho khách hàng VNL FastFood.
                </p>

                <div className="delivery-home-page__hero-actions">
                  <button
                    type="button"
                    className="delivery-home-page__btn delivery-home-page__btn--primary"
                    onClick={() => {
                      if (currentUser) {
                        navigate('/delivery/order/menu');
                        return;
                      }
                      openSignInModal('/delivery/order/menu');
                    }}
                  >
                    Start Ordering
                  </button>
                  <Link to="/delivery/menu" className="delivery-home-page__btn delivery-home-page__btn--secondary">
                    Explore Menu
                  </Link>
                </div>
              </div>
            </div>

            <aside className="delivery-home-page__hero-signin">
              <h2 className="delivery-home-page__panel-title">New Access to VNL FastFood</h2>
              <p className="delivery-home-page__panel-text">
                Sign in to order faster, manage your account and access exclusive deals.
              </p>

              <form className="delivery-home-page__form" onSubmit={handleInlineSignIn}>
                <div className="delivery-home-page__field">
                  <label className="delivery-home-page__label" htmlFor="delivery-login-id">Email / Phone</label>
                  <input
                    id="delivery-login-id"
                    name="email"
                    className="delivery-home-page__input"
                    type="text"
                    defaultValue="lan.nguyen@example.com"
                    placeholder="Enter your email or phone"
                    onChange={clearSignInError}
                  />
                </div>

                <div className="delivery-home-page__field">
                  <label className="delivery-home-page__label" htmlFor="delivery-login-password">Password</label>
                  <input
                    id="delivery-login-password"
                    name="password"
                    className="delivery-home-page__input"
                    type="password"
                    defaultValue="VnlFastfood1"
                    placeholder="Enter password"
                    onChange={clearSignInError}
                  />
                </div>

                <div className="delivery-home-page__form-row">
                  <label className="delivery-home-page__remember">
                    <input type="checkbox" defaultChecked />
                    <span>Remember me</span>
                  </label>

                  <button type="button" className="delivery-home-page__link" onClick={() => navigate('/delivery/forgot-password')}>Forgot Password?</button>
                </div>

                {signInError ? <p className="delivery-home-page__form-error">{signInError}</p> : null}

                <button type="submit" className="delivery-home-page__btn delivery-home-page__btn--primary">Sign In</button>

                <button type="button" className="delivery-home-page__ghost-btn" onClick={() => navigate('/delivery/register')}>
                  Create an Account
                </button>
              </form>
            </aside>
          </section>

          <section className="delivery-home-page__promo-grid">
            {promoCards.map((card) => (
              <article key={card.title} className="delivery-home-page__promo-card">
                <img src={card.image} alt={card.title} />
                <div className="delivery-home-page__promo-body">
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <Link to={card.href} className="delivery-home-page__btn delivery-home-page__btn--secondary">
                    {card.cta}
                  </Link>
                </div>
              </article>
            ))}
          </section>

          <section className="delivery-home-page__section">
            <h2 className="delivery-home-page__section-title">How VNL Delivery Works</h2>

            <div className="delivery-home-page__works-grid">
              <div className="delivery-home-page__works-steps">
                {workSteps.map((step, index) => (
                  <article key={step.title} className="delivery-home-page__step">
                    <div className="delivery-home-page__step-number">{index + 1}</div>
                    <h4>{step.title}</h4>
                    <p>{step.text}</p>
                  </article>
                ))}
              </div>

              <div className="delivery-home-page__works-image">
                <img src="/images/delivery/processDelivery.jpg" alt="How VNL delivery works" />
              </div>
            </div>

            <div style={{ marginTop: '22px' }}>
              <button
                type="button"
                className="delivery-home-page__btn delivery-home-page__btn--primary"
                onClick={() => {
                  if (currentUser) {
                    navigate('/delivery/order/menu');
                    return;
                  }
                  openSignInModal('/delivery/order/menu');
                }}
              >
                Start to Order
              </button>
            </div>
          </section>

          <section className="delivery-home-page__section">
            <div className="delivery-home-page__app-grid">
              <div className="delivery-home-page__app-copy">
                <div className="delivery-home-page__hero-badge">APP BENEFITS</div>
                <h2 className="delivery-home-page__section-title">Order faster with the VNL FastFood app</h2>
                <p className="delivery-home-page__panel-text">
                  Lưu địa chỉ, theo dõi đơn hàng theo thời gian thực, nhận ưu đãi độc quyền và đặt lại món yêu thích nhanh hơn chỉ với vài chạm.
                </p>

                <ul className="delivery-home-page__app-benefits">
                  <li>Đặt hàng nhanh hơn</li>
                  <li>Theo dõi đơn hàng theo thời gian thực</li>
                  <li>Nhận ưu đãi độc quyền trên app</li>
                  <li>Lưu địa chỉ và món yêu thích</li>
                </ul>

                <div className="delivery-home-page__hero-actions">
                  <button type="button" className="delivery-home-page__btn delivery-home-page__btn--primary">Download App</button>
                  <button type="button" className="delivery-home-page__btn delivery-home-page__btn--secondary">Scan QR</button>
                </div>
              </div>

              <div className="delivery-home-page__app-visual">
                <img src="/images/delivery/app.jpg" alt="VNL FastFood mobile app" />
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="delivery-home-page__footer">
        <div className="delivery-home-page__container">
          <div className="delivery-home-page__footer-grid">
            <div>
              <h4>Menu</h4>
              <ul>
                <li>Promotions</li>
                <li>Main Menu</li>
                <li>Combo</li>
                <li>Beverages</li>
              </ul>
            </div>

            <div>
              <h4>Support</h4>
              <ul>
                <li>FAQ</li>
                <li>Track Order</li>
                <li>Contact Us</li>
                <li>Help Center</li>
              </ul>
            </div>

            <div>
              <h4>Policy</h4>
              <ul>
                <li>Terms & Conditions</li>
                <li>Privacy Policy</li>
                <li>Refund Policy</li>
                <li>Guest Order Policy</li>
              </ul>
            </div>

            <div>
              <h4>Follow Us</h4>
              <ul>
                <li>Facebook</li>
                <li>Instagram</li>
                <li>TikTok</li>
                <li>Zalo</li>
              </ul>
            </div>
          </div>

          <div className="delivery-home-page__footer-bottom">© 2026 VNL FastFood Delivery. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

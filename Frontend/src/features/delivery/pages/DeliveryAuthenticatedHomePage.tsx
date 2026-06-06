import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { deliveryOffers } from '../data';
import { deliveryApi } from '../api/deliveryApi';
import {
  getDeliveryCurrentOrders,
  getDeliveryCurrentUser,
  getDeliveryFavoriteMenuItems,
  getDeliverySelectedAddress,
  useDeliveryStore,
} from '../store/deliveryStore';

/*
  ẢNH DÙNG Ở HOME SAU ĐĂNG NHẬP:
  - Không import ảnh trực tiếp.
  - Banner slide lấy từ deliveryOffers.image
  - Process work dùng ảnh public:
    /images/delivery/processDelivery.jpg
  - Không dùng themify icon.
*/

export function DeliveryAuthenticatedHomePage() {
  const navigate = useNavigate();

  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const selectedAddress = useDeliveryStore(getDeliverySelectedAddress);
  const historyOrders = useDeliveryStore(getDeliveryCurrentOrders);
  const favoriteItems = useDeliveryStore(getDeliveryFavoriteMenuItems);
  const addToCart = useDeliveryStore((state) => state.addToCart);
  const menuItems = useDeliveryStore((state) => state.menuItems);

  const [activeSlide, setActiveSlide] = useState(0);

  const [selectedOrderForFeedback, setSelectedOrderForFeedback] = useState<any | null>(null);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackContent, setFeedbackContent] = useState<string>('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState<boolean>(false);
  const [feedbackSuccessMessage, setFeedbackSuccessMessage] = useState<string>('');

  const slides = useMemo(() => deliveryOffers.slice(0, 4), []);
  const latestOrders = historyOrders.slice(0, 3);

  const quickOrderItems = useMemo(() => {
    return menuItems
      .filter((item) => item.isFeatured || item.categoryKey === 'promotions')
      .slice(0, 3);
  }, [menuItems]);

  useEffect(() => {
    if (slides.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 3500);

    return () => window.clearInterval(timer);
  }, [slides]);

const handleQuickOrderToMenu = (menuItemId: string) => {
  addToCart(menuItemId);
  navigate('/delivery/order/menu', {
    state: {
      toastMessage: 'Đã thêm món vào đơn hàng',
      addedAt: Date.now(),
    },
  });
};

  const handleSubmitFeedback = async () => {
    if (!selectedOrderForFeedback || !currentUser) return;
    setIsSubmittingFeedback(true);
    try {
      const res = await deliveryApi.submitFeedback({
        branchID: selectedOrderForFeedback.branchId || 'S001',
        customerName: currentUser.fullName || `${currentUser.firstName} ${currentUser.lastName}`.trim(),
        rating: feedbackRating,
        content: feedbackContent,
      });
      if (res.data?.ok) {
        setFeedbackSuccessMessage('Đánh giá của bạn đã được gửi thành công!');
        setFeedbackContent('');
        setFeedbackRating(5);
        setTimeout(() => {
          setSelectedOrderForFeedback(null);
          setFeedbackSuccessMessage('');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi gửi đánh giá.');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  const currentSlide = slides[activeSlide] ?? slides[0];
  const latestTrackLink = latestOrders[0]
    ? `/delivery/order/tracking/${latestOrders[0].code}`
    : '/delivery/track-order';

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <section className="delivery-account-home__hero">
          <div className="delivery-account-home__slider">
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="delivery-account-home__slider-image"
            />

            <div className="delivery-account-home__slider-overlay">
              <div className="delivery-account-home__slider-badge">
                {currentSlide.highlight ?? 'HOT DEAL'}
              </div>

              <h1>{currentSlide.title}</h1>
              <p>{currentSlide.summary}</p>
            </div>

            <div className="delivery-account-home__slider-dots">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`delivery-account-home__slider-dot${index === activeSlide ? ' delivery-account-home__slider-dot--active' : ''}`}
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => setActiveSlide(index)}
                />
              ))}
            </div>

            <aside className="delivery-account-home__hero-panel">
              <h2>
                Welcome back, {currentUser.firstName},
              </h2>

              <div className="delivery-account-home__hero-address-title">
                We&apos;re delivering to
              </div>

              <div className="delivery-account-home__hero-address-box">
                <div className="delivery-account-home__hero-address-label">
                  {selectedAddress?.label ?? 'Chưa có địa chỉ giao hàng'}
                </div>
                <p>
                  {selectedAddress
                    ? `${selectedAddress.houseNumber} ${selectedAddress.street}, ${selectedAddress.ward}, ${selectedAddress.city}`
                    : 'Hãy thêm địa chỉ để bắt đầu đặt món.'}
                </p>
              </div>

              <div className="delivery-account-home__hero-address-link">
                <Link to="/delivery/account/address-book">
                  + Add new address
                </Link>
              </div>

              <p className="delivery-account-home__hero-note">
                Your food will arrive in approximately {selectedAddress?.estimatedDeliveryTime ?? '25 - 35 phút'}.
              </p>

              <div className="delivery-account-home__hero-actions">
                <Link
                  className="delivery-account-home__cta delivery-account-home__cta--primary"
                  to={selectedAddress ? '/delivery/order/menu' : '/delivery/account/address-book/new'}
                >
                  Start New Order
                </Link>

                <Link
                  className="delivery-account-home__cta delivery-account-home__cta--secondary"
                  to={latestTrackLink}
                >
                  Track My Order
                </Link>
              </div>
            </aside>
          </div>
        </section>

        <section className="delivery-account-home__two-col">
          <article className="delivery-account-home__info-block">
            <div className="delivery-account-home__block-heading">
              <h2>Order History</h2>
            </div>

            {latestOrders.length === 0 ? (
              <div className="delivery-account-home__empty">
                <div className="delivery-account-home__empty-icon">📦</div>
                <div>
                  <strong>Chưa có đơn gần đây</strong>
                  <p>Đơn mới của mi sẽ hiện ở đây để reorder nhanh.</p>
                </div>
              </div>
            ) : (
              latestOrders.map((order) => (
                <div key={order.id} className="delivery-account-home__history-item">
                  <div className="delivery-account-home__history-icon">📦</div>

                  <div className="delivery-account-home__history-copy">
                    <strong>{order.code}</strong>
                    <p>
                      {order.status} • {order.total.toLocaleString('vi-VN')}đ
                    </p>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginTop: '4px' }}>
                      <Link to={`/delivery/order/tracking/${order.code}`} style={{ fontSize: '0.9rem' }}>
                        Track this order
                      </Link>
                      {order.status === 'completed' && (
                        <button
                          type="button"
                          onClick={() => setSelectedOrderForFeedback(order)}
                          style={{
                            border: 'none',
                            background: 'none',
                            padding: 0,
                            font: 'inherit',
                            cursor: 'pointer',
                            color: '#d62828',
                            fontWeight: 700,
                            fontSize: '0.9rem'
                          }}
                        >
                          Gửi đánh giá
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </article>

          <article className="delivery-account-home__info-block">
            <div className="delivery-account-home__block-heading">
              <h2>My Favorites</h2>
            </div>

            {favoriteItems.length === 0 ? (
              <div className="delivery-account-home__empty">
                <div className="delivery-account-home__empty-icon">❤️</div>
                <div>
                  <strong>Chưa có món yêu thích</strong>
                  <p>Mi có thể lưu special requests, favorite meals và items khi checkout.</p>
                </div>
              </div>
            ) : (
              <div className="delivery-account-home__favorite-list">
                {favoriteItems.slice(0, 2).map((item) => (
                  <div key={item.id} className="delivery-account-home__favorite-item">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.basePrice.toLocaleString('vi-VN')}đ</p>
                      <button
                        type="button"
                        className="delivery-account-home__text-link"
                        onClick={() => handleQuickOrderToMenu(item.id)}
                      >
                        Quick add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>

        <section className="delivery-account-home__quick-order">
          <div className="delivery-account-home__block-heading delivery-account-home__block-heading--inline">
            <h2>Quick Order A Value Meal</h2>
            <Link to="/delivery/order/menu">View all value meals</Link>
          </div>

          <div className="delivery-account-home__quick-grid">
            {quickOrderItems.map((item) => (
              <article key={item.id} className="delivery-account-home__quick-card">
                <img src={item.image} alt={item.name} />
                <h3>{item.name}</h3>
                <button
                  type="button"
                  className="delivery-account-home__quick-button"
                  onClick={() => handleQuickOrderToMenu(item.id)}
                >
                  Quick Order
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="delivery-account-home__works">
          <div className="delivery-account-home__block-heading">
            <h2>How does McDelivery™ Work?</h2>
          </div>

          <div className="delivery-account-home__works-card">
            <img
              src="/images/delivery/processDelivery.jpg"
              alt="How delivery works"
              className="delivery-account-home__works-image"
            />

            <div className="delivery-account-home__works-actions">
              <Link
                className="delivery-account-home__cta delivery-account-home__cta--primary delivery-account-home__cta--wide"
                to={selectedAddress ? '/delivery/order/menu' : '/delivery/account/address-book/new'}
              >
                Start to Order
              </Link>
            </div>
          </div>
        </section>
      </div>

      {selectedOrderForFeedback && (
        <div className="delivery-feedback-modal">
          <div className="delivery-feedback-modal__dialog">
            <div className="delivery-feedback-modal__header">
              <h3>Đánh giá đơn hàng {selectedOrderForFeedback.code}</h3>
              <button 
                type="button" 
                className="delivery-feedback-modal__close"
                onClick={() => setSelectedOrderForFeedback(null)}
              >
                &times;
              </button>
            </div>
            
            {feedbackSuccessMessage ? (
              <div style={{ color: '#2e7d32', textAlign: 'center', padding: '20px 0', fontWeight: 'bold' }}>
                {feedbackSuccessMessage}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <p style={{ margin: '0 0 6px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Chọn số sao đánh giá:</p>
                  <div className="delivery-feedback-modal__stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span 
                        key={star} 
                        onClick={() => setFeedbackRating(star)}
                        className={star <= feedbackRating ? 'delivery-feedback-modal__star--active' : ''}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p style={{ margin: '0 0 6px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Ý kiến đóng góp:</p>
                  <textarea
                    rows={4}
                    value={feedbackContent}
                    onChange={(e) => setFeedbackContent(e.target.value)}
                    placeholder="Hãy chia sẻ trải nghiệm của bạn về món ăn và dịch vụ..."
                    className="delivery-home-page__input"
                    style={{ height: 'auto', padding: '10px 14px', resize: 'vertical' }}
                  />
                </div>

                <button
                  type="button"
                  disabled={isSubmittingFeedback || !feedbackContent.trim()}
                  onClick={handleSubmitFeedback}
                  className="delivery-home-page__btn delivery-home-page__btn--primary"
                  style={{ width: '100%', marginTop: '10px' }}
                >
                  {isSubmittingFeedback ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
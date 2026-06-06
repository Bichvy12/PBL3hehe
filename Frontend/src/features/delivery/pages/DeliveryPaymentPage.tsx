import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { DeliveryOrderFlowStepper } from '../components/order/DeliveryOrderFlowStepper';
import {
  getDeliveryCartSummary,
  getDeliveryCurrentUser,
  getDeliverySelectedAddress,
  getDeliveryUserCards,
  useDeliveryStore,
} from '../store/deliveryStore';
import { deliveryApi } from '../api/deliveryApi';
import axiosClient from '../../../api/axiosClient';

/*
  PAYMENT PAGE:
  - Không import ảnh trực tiếp
  - Dùng icon themify ti-trash cho thao tác remove coupon
*/

export function DeliveryPaymentPage() {
  const navigate = useNavigate();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const selectedAddress = useDeliveryStore(getDeliverySelectedAddress);
  const cartItems = useDeliveryStore((state) => state.cartItems);
  const cartSummary = useDeliveryStore(getDeliveryCartSummary);
  const reviewReady = useDeliveryStore((state) => state.reviewReady);
  const selectedPaymentMethod = useDeliveryStore((state) => state.selectedPaymentMethod);
  const setSelectedPaymentMethod = useDeliveryStore((state) => state.setSelectedPaymentMethod);
  const appliedCouponCode = useDeliveryStore((state) => state.appliedCouponCode);
  const applyCoupon = useDeliveryStore((state) => state.applyCoupon);
  const removeCoupon = useDeliveryStore((state) => state.removeCoupon);
  const checkout = useDeliveryStore((state) => state.checkout);
  const clearCart = useDeliveryStore((state) => state.clearCart);
  const savedCards = useDeliveryStore(getDeliveryUserCards);

  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    const fetchCoupons = async () => {
      try {
        const res = await deliveryApi.getActivePromotions('delivery');
        if (res.data && Array.isArray(res.data) && active) {
          setAvailableCoupons(res.data);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh sách khuyến mại:', err);
      }
    };
    fetchCoupons();
    return () => {
      active = false;
    };
  }, []);
  const [couponInput, setCouponInput] = useState(appliedCouponCode ?? '');
  const [couponMessage, setCouponMessage] = useState('');

  const [showQrModal, setShowQrModal] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [paymentDone, setPaymentDone] = useState(false);

  // Self-healing check for local storage
  useEffect(() => {
    if (selectedPaymentMethod !== 'cash' && selectedPaymentMethod !== 'transfer') {
      setSelectedPaymentMethod('cash');
    }
  }, [selectedPaymentMethod, setSelectedPaymentMethod]);

  // Inject keyframe animations
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const styleId = 'delivery-payment-custom-styles';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  // Polling check trạng thái thanh toán của khách hàng
  useEffect(() => {
    if (!showQrModal || !currentOrder?.id) return;

    let active = true;
    const interval = setInterval(async () => {
      try {
        const res = await axiosClient.get(`/Order/${currentOrder.id}/status`);
        if (res.data && res.data.ok && res.data.isPaid && active) {
          clearInterval(interval);
          setPaymentDone(true);
          clearCart(); // Clear the cart now since payment succeeded!
          setTimeout(() => {
            if (active) {
              setShowQrModal(false);
              navigate(`/delivery/order/confirmation/${currentOrder.code}`);
            }
          }, 2000);
        }
      } catch (err) {
        console.error('Lỗi khi kiểm tra trạng thái thanh toán:', err);
      }
    }, 2000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [showQrModal, currentOrder, navigate, clearCart]);

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  if (!selectedAddress) {
    return <Navigate to="/delivery/account/address-book/new" replace />;
  }

  if (cartItems.length === 0) {
    return <Navigate to="/delivery/order/menu" replace />;
  }

  if (!reviewReady) {
    return <Navigate to="/delivery/checkout" replace />;
  }

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-breadcrumb">
          Menu <span>/</span> Payment
        </div>

        <DeliveryOrderFlowStepper stage={4} />

        <div className="delivery-payment-layout">
          <section className="delivery-payment-main">
            <div className="delivery-review-card">
              <div className="delivery-review-card__heading">
                <h1>Select your payment type</h1>
                <p>Đơn đã được rà xong. Chọn phương thức thanh toán rồi xác nhận payment để tạo đơn cuối cùng.</p>
              </div>

              <div className="delivery-review-card__body">
                <div className="delivery-payment-methods">
                  <label className={`delivery-payment-method${selectedPaymentMethod === 'cash' ? ' delivery-payment-method--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedPaymentMethod === 'cash'}
                      onChange={() => setSelectedPaymentMethod('cash')}
                    />

                    <div>
                      <strong>Cash</strong>
                      <p>Thanh toán khi tài xế giao món.</p>
                    </div>
                  </label>

                  <label className={`delivery-payment-method${selectedPaymentMethod === 'transfer' ? ' delivery-payment-method--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedPaymentMethod === 'transfer'}
                      onChange={() => setSelectedPaymentMethod('transfer')}
                    />

                    <div>
                      <strong>Bank Transfer (QR Code)</strong>
                      <p>Quét mã QR để chuyển khoản nhanh qua tài khoản ngân hàng.</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="delivery-review-card">
              <div className="delivery-review-card__heading delivery-review-card__heading--tight">
                <h2>Coupon & Final Check</h2>
                <p>Mi có thể áp mã giảm giá ở đây trước khi confirm payment.</p>
              </div>

              <div className="delivery-review-card__body">
                <div className="delivery-coupon-box">
                  <input
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value.toUpperCase())}
                    placeholder="Nhập coupon code"
                  />

                  <div className="delivery-coupon-box__actions">
                    <button
                      type="button"
                      className="delivery-secondary-button"
                      onClick={async () => {
                        const result = await applyCoupon(couponInput);
                        setCouponMessage(result.message);
                      }}
                    >
                      Apply
                    </button>

                    {appliedCouponCode ? (
                      <button
                        type="button"
                        className="delivery-icon-button delivery-icon-button--danger"
                        onClick={removeCoupon}
                        aria-label="Remove coupon"
                        title="Remove coupon"
                      >
                        <i className="ti-trash" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {couponMessage ? (
                  <p className="delivery-checkout__note">{couponMessage}</p>
                ) : null}

                <div className="delivery-coupon-tags">
                  {availableCoupons.map((coupon) => (
                    <button
                      key={coupon.promotionID || coupon.id}
                      type="button"
                      className="delivery-coupon-tag"
                      onClick={() => setCouponInput(coupon.code)}
                    >
                      {coupon.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <aside className="delivery-review-summary">
            <div className="delivery-review-summary__card">
              <h2>Order Summary</h2>

              <div className="delivery-review-summary__meta">
                <div>
                  <span>Deliver To:</span>
                  <strong>
                    {selectedAddress.houseNumber} {selectedAddress.street}, {selectedAddress.ward}, {selectedAddress.city}
                  </strong>
                </div>

                <div>
                  <span>Contact Number:</span>
                  <strong>{currentUser.contactNumber}</strong>
                </div>

                <div>
                  <span>Estimated Delivery Time:</span>
                  <strong>{selectedAddress.estimatedDeliveryTime}</strong>
                </div>
              </div>

              <div className="delivery-review-summary__totals">
                <div>
                  <span>Sub Total:</span>
                  <strong>VND {cartSummary.subtotal.toLocaleString('vi-VN')}</strong>
                </div>

                <div>
                  <span>Delivery Charge:</span>
                  <strong>VND {cartSummary.deliveryCharge.toLocaleString('vi-VN')}</strong>
                </div>

                <div>
                  <span>Discount:</span>
                  <strong>- VND {cartSummary.discount.toLocaleString('vi-VN')}</strong>
                </div>

                <div className="delivery-review-summary__grand">
                  <span>Total:</span>
                  <strong>VND {cartSummary.total.toLocaleString('vi-VN')}</strong>
                </div>
              </div>


              <div className="delivery-review-summary__actions">
                <button
                  type="button"
                  className="delivery-primary-button delivery-primary-button--full delivery-primary-button--mc"
                  onClick={async () => {
                    try {
                      console.log("Bắt đầu checkout. Phương thức:", selectedPaymentMethod);
                      const createdOrder = await checkout();
                      console.log("Kết quả checkout:", createdOrder);
                      if (!createdOrder) {
                        alert("Không thể tạo đơn hàng. Vui lòng kiểm tra lại thông tin địa chỉ hoặc giỏ hàng trong Console.");
                        return;
                      }
                      if (selectedPaymentMethod === 'transfer') {
                        setCurrentOrder(createdOrder);
                        setPaymentDone(false);
                        setShowQrModal(true);
                      } else {
                        navigate(`/delivery/order/confirmation/${createdOrder.code}`);
                      }
                    } catch (err: any) {
                      console.error("Lỗi trong onClick Confirm Payment:", err);
                      alert("Đã xảy ra lỗi khi xác nhận thanh toán: " + (err.message || err));
                    }
                  }}
                >
                  Confirm Payment
                </button>

                <Link className="delivery-review-summary__back" to="/delivery/checkout">
                  Review Order
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showQrModal && currentOrder && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <button 
              type="button" 
              onClick={() => setShowQrModal(false)} 
              style={closeButtonStyle}
              aria-label="Close"
            >
              ✕
            </button>
            
            {paymentDone ? (
              <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                <div style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 20px',
                  boxShadow: '0 8px 16px rgba(22, 163, 74, 0.2)'
                }}>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', marginBottom: 8 }}>
                  Thanh toán thành công!
                </h3>
                <p style={{ color: '#64748B', fontSize: '0.92rem', lineHeight: 1.5 }}>
                  Hệ thống đã nhận được tiền chuyển khoản. Đơn hàng của bạn đang được chuẩn bị.
                </p>
              </div>
            ) : (
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>
                  Quét mã QR thanh toán
                </h3>
                <p style={{ color: '#64748B', fontSize: '0.88rem', marginBottom: 20 }}>
                  Vui lòng sử dụng ứng dụng Ngân hàng hoặc Ví điện tử quét mã QR bên dưới để thanh toán.
                </p>
                
                <div style={{
                  background: '#F8FAFC',
                  borderRadius: 16,
                  padding: 12,
                  display: 'inline-block',
                  border: '1px solid #E2E8F0',
                  marginBottom: 20,
                }}>
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${window.location.protocol}//${window.location.host}/pay-mock?orderId=${currentOrder.id}`)}`}
                    alt="QR Code thanh toán"
                    style={{ width: 200, height: 200, display: 'block' }}
                  />
                </div>
                
                <div style={{
                  background: '#F1F5F9',
                  borderRadius: 12,
                  padding: '12px 16px',
                  marginBottom: 18,
                  textAlign: 'left'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.88rem' }}>
                    <span style={{ color: '#64748B' }}>Mã đơn hàng:</span>
                    <strong style={{ color: '#0F172A' }}>{currentOrder.code}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ color: '#64748B' }}>Số tiền:</span>
                    <strong style={{ color: '#2563EB', fontSize: '1rem' }}>
                      VND {cartSummary.total.toLocaleString('vi-VN')}
                    </strong>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#64748B', fontSize: '0.82rem', marginBottom: 16 }}>
                  <div className="delivery-loading-spinner" style={{
                    width: 14,
                    height: 14,
                    border: '2px solid #E2E8F0',
                    borderTop: '2px solid #2563EB',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <span>Đang chờ bạn quét mã và thanh toán...</span>
                </div>
                
                <a 
                  href={`${window.location.protocol}//${window.location.host}/pay-mock?orderId=${currentOrder.id}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ 
                    color: '#2563EB', 
                    textDecoration: 'underline', 
                    fontSize: '0.88rem', 
                    fontWeight: 'bold',
                    display: 'block'
                  }}
                >
                  [Giả lập] Click vào đây để thanh toán (mở tab điện thoại)
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

// ── Styles (Aesthetic HSL Design for QR Modal) ───────────────
const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.65)',
  backdropFilter: 'blur(8px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  zIndex: 1000,
  fontFamily: '"Inter", sans-serif',
};

const modalStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 440,
  background: '#FFFFFF',
  borderRadius: 24,
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  padding: 32,
  textAlign: 'center',
  position: 'relative',
  border: '1px solid #E2E8F0',
};

const closeButtonStyle: React.CSSProperties = {
  position: 'absolute',
  top: 16,
  right: 16,
  width: 32,
  height: 32,
  borderRadius: '50%',
  background: '#F1F5F9',
  border: 'none',
  fontSize: 18,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#64748B',
  transition: 'background 0.2s',
};
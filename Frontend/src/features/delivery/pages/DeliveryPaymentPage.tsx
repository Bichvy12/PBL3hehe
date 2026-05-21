import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { DeliveryOrderFlowStepper } from '../components/order/DeliveryOrderFlowStepper';
import {
  getAvailableCoupons,
  getDeliveryCartSummary,
  getDeliveryCurrentUser,
  getDeliverySelectedAddress,
  getDeliveryUserCards,
  useDeliveryStore,
} from '../store/deliveryStore';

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
  const savedCards = useDeliveryStore(getDeliveryUserCards);

  const availableCoupons = useMemo(() => getAvailableCoupons(), []);
  const [couponInput, setCouponInput] = useState(appliedCouponCode ?? '');
  const [couponMessage, setCouponMessage] = useState('');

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
                  <label className={`delivery-payment-method${selectedPaymentMethod === 'card' ? ' delivery-payment-method--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedPaymentMethod === 'card'}
                      onChange={() => setSelectedPaymentMethod('card')}
                    />

                    <div>
                      <strong>Credit/Debit Card</strong>
                      <p>{savedCards[0] ? `${savedCards[0].brand} •••• ${savedCards[0].last4}` : 'Use a new card'}</p>
                    </div>
                  </label>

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

                  <label className={`delivery-payment-method${selectedPaymentMethod === 'wallet' ? ' delivery-payment-method--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedPaymentMethod === 'wallet'}
                      onChange={() => setSelectedPaymentMethod('wallet')}
                    />

                    <div>
                      <strong>Wallet</strong>
                      <p>Mock ví điện tử cho demo luồng thanh toán.</p>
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
                      onClick={() => {
                        const result = applyCoupon(couponInput);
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
                      key={coupon.id}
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
                  <span>Tax:</span>
                  <strong>VND {cartSummary.tax.toLocaleString('vi-VN')}</strong>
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
                    const createdOrder = await checkout();
                    if (!createdOrder) return;
                    navigate(`/delivery/order/confirmation/${createdOrder.code}`);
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
    </main>
  );
}
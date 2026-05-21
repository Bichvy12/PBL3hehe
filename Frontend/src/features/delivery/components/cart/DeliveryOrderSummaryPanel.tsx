import { Link } from 'react-router-dom';
import { getDeliveryCartSummary, getDeliveryCurrentUser, getDeliverySelectedAddress, useDeliveryStore } from '../../store/deliveryStore';

interface DeliveryOrderSummaryPanelProps {
  compact?: boolean;
  primaryActionLabel?: string;
  primaryActionTo?: string;
  hidePrimaryAction?: boolean;
}

export function DeliveryOrderSummaryPanel({
  compact = false,
  primaryActionLabel = 'Review Order',
  primaryActionTo = '/delivery/checkout',
  hidePrimaryAction = false,
}: DeliveryOrderSummaryPanelProps) {
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const selectedAddress = useDeliveryStore(getDeliverySelectedAddress);
  const cartSummary = useDeliveryStore(getDeliveryCartSummary);
  const cartItems = useDeliveryStore((state) => state.cartItems);
  const appliedCouponCode = useDeliveryStore((state) => state.appliedCouponCode);
  const deliveryTimeLabel = useDeliveryStore((state) => state.deliveryTimeLabel);
  const increaseCartItem = useDeliveryStore((state) => state.increaseCartItem);
  const decreaseCartItem = useDeliveryStore((state) => state.decreaseCartItem);
  const removeCartItem = useDeliveryStore((state) => state.removeCartItem);

  return (
    <aside className={`delivery-order-panel${compact ? ' delivery-order-panel--compact' : ''}`}>
      <h2 className="delivery-order-panel__title">My Order</h2>

      <div className="delivery-order-panel__meta">
        <div>
          <span>Delivery To</span>
          <strong>{selectedAddress?.label ?? 'Chưa chọn địa chỉ'}</strong>
          <p>
            {selectedAddress
              ? `${selectedAddress.houseNumber} ${selectedAddress.street}, ${selectedAddress.ward}, ${selectedAddress.city}`
              : 'Đăng nhập và chọn địa chỉ để bắt đầu đặt hàng.'}
          </p>
        </div>

        <div>
          <span>Contact Number</span>
          <strong>{currentUser?.contactNumber ?? '--'}</strong>
        </div>

        <div>
          <span>Estimated Delivery Time</span>
          <strong>{deliveryTimeLabel}</strong>
        </div>
      </div>

      <div className="delivery-order-panel__totals">
        <div><span>Sub Total</span><strong>{cartSummary.subtotal.toLocaleString('vi-VN')}đ</strong></div>
        <div><span>Delivery Charge</span><strong>{cartSummary.deliveryCharge.toLocaleString('vi-VN')}đ</strong></div>
        <div><span>Tax</span><strong>{cartSummary.tax.toLocaleString('vi-VN')}đ</strong></div>
        <div><span>Discount</span><strong>-{cartSummary.discount.toLocaleString('vi-VN')}đ</strong></div>
        <div className="delivery-order-panel__grand-total"><span>Total</span><strong>{cartSummary.total.toLocaleString('vi-VN')}đ</strong></div>
      </div>

      {hidePrimaryAction ? null : (
        <Link
          to={primaryActionTo}
          className={`delivery-primary-button delivery-primary-button--full${!currentUser || !selectedAddress || cartItems.length === 0 ? ' delivery-primary-button--disabled' : ''}`}
          onClick={(event) => {
            if (!currentUser || !selectedAddress || cartItems.length === 0) {
              event.preventDefault();
            }
          }}
        >
          {primaryActionLabel}
        </Link>
      )}

      <div className="delivery-order-panel__coupon-row">
        <span>Got a coupon code?</span>
        <strong>{appliedCouponCode ?? 'Chưa áp dụng'}</strong>
      </div>

      <div className="delivery-order-panel__details">
        <h3>Order Details</h3>
        {cartItems.length === 0 ? (
          <p className="delivery-order-panel__empty">No items have been added.</p>
        ) : (
          cartItems.map((item) => (
            <div key={item.menuItemId} className="delivery-order-panel__item">
              <img src={item.image} alt={item.name} />
              <div className="delivery-order-panel__item-copy">
                <strong>{item.name}</strong>
                <span>{item.unitPrice.toLocaleString('vi-VN')}đ</span>
                {item.note ? <small>{item.note}</small> : null}

                <div className="delivery-order-panel__item-actions">
                  <div className="delivery-order-panel__qty">
                    <button type="button" onClick={() => decreaseCartItem(item.menuItemId)}>-</button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => increaseCartItem(item.menuItemId)}>+</button>
                  </div>

                  <button
                    type="button"
                    className="delivery-icon-button delivery-icon-button--danger"
                    onClick={() => removeCartItem(item.menuItemId)}
                    aria-label="Remove item"
                    title="Remove item"
                  >
                    <i className="ti-trash" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <strong className="delivery-order-panel__item-total">
                {(item.unitPrice * item.quantity).toLocaleString('vi-VN')}đ
              </strong>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
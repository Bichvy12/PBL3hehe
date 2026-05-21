import { Link, Navigate, useNavigate } from 'react-router-dom';
import { DeliveryOrderFlowStepper } from '../components/order/DeliveryOrderFlowStepper';
import {
  getDeliveryCartSummary,
  getDeliveryCurrentUser,
  getDeliverySelectedAddress,
  useDeliveryStore,
} from '../store/deliveryStore';

export function CheckoutPage() {
  const navigate = useNavigate();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const selectedAddress = useDeliveryStore(getDeliverySelectedAddress);
  const cartItems = useDeliveryStore((state) => state.cartItems);
  const cartSummary = useDeliveryStore(getDeliveryCartSummary);
  const deliveryInstructions = useDeliveryStore((state) => state.deliveryInstructions);
  const setDeliveryInstructions = useDeliveryStore((state) => state.setDeliveryInstructions);
  const increaseCartItem = useDeliveryStore((state) => state.increaseCartItem);
  const decreaseCartItem = useDeliveryStore((state) => state.decreaseCartItem);
  const removeCartItem = useDeliveryStore((state) => state.removeCartItem);
  const markOrderReviewed = useDeliveryStore((state) => state.markOrderReviewed);

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  if (!selectedAddress) {
    return <Navigate to="/delivery/account/address-book/new" replace />;
  }

  if (cartItems.length === 0) {
    return <Navigate to="/delivery/order/menu" replace />;
  }

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-breadcrumb">
          Menu <span>/</span> Review Order
        </div>

        <DeliveryOrderFlowStepper stage={3} />

        <div className="delivery-review-layout">
          <section className="delivery-review-main">
            <div className="delivery-review-card">
              <div className="delivery-review-card__heading">
                <h1>Review and Confirm Order</h1>
                <p />
              </div>

              <div className="delivery-review-card__body">
                <div className="delivery-review-order-list">
                  {cartItems.map((item) => (
                    <article key={item.menuItemId} className="delivery-review-order-item">
                      <img src={item.image} alt={item.name} />

                      <div className="delivery-review-order-item__copy">
                        <strong>{item.name}</strong>
                        <span>{item.unitPrice.toLocaleString('vi-VN')}đ / phần</span>
                        {item.note ? <small>{item.note}</small> : null}

                        <div className="delivery-review-order-item__qty">
                          <button type="button" onClick={() => decreaseCartItem(item.menuItemId)}>
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button type="button" onClick={() => increaseCartItem(item.menuItemId)}>
                            +
                          </button>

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

                      <div className="delivery-review-order-item__price">
                        {(item.quantity * item.unitPrice).toLocaleString('vi-VN')}đ
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            <div className="delivery-review-card">
              <div className="delivery-review-card__heading delivery-review-card__heading--tight">
                <h2>Delivery Instructions to Rider</h2>
                <p>
                  Please note that certain special characters such as <strong>&gt;</strong>, <strong>&quot;</strong> and <strong>;</strong> are not allowed.
                </p>
              </div>

              <div className="delivery-review-card__body">
                <textarea
                  className="delivery-review-card__instructions"
                  value={deliveryInstructions}
                  onChange={(event) => setDeliveryInstructions(event.target.value.replace(/[>";]/g, ''))}
                  placeholder="Eg. Next to An Phu Supermarket, D2."
                />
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

                <div className="delivery-review-summary__grand">
                  <span>Total:</span>
                  <strong>VND {cartSummary.total.toLocaleString('vi-VN')}</strong>
                </div>
              </div>

              <div className="delivery-review-summary__actions">
                <button
                  type="button"
                  className="delivery-primary-button delivery-primary-button--full delivery-primary-button--mc"
                  onClick={() => {
                    markOrderReviewed();
                    navigate('/delivery/payment');
                  }}
                >
                  Confirm Order
                </button>

                <Link className="delivery-review-summary__back" to="/delivery/order/menu">
                  Add More Items
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
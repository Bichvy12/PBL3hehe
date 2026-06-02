import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { deliveryApi } from '../api/deliveryApi';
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

  const [branches, setBranches] = useState<any[]>([]);
  const selectedBranchId = useDeliveryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDeliveryStore((state) => state.setSelectedBranchId);

  useEffect(() => {
    deliveryApi.getBranches()
      .then((res) => {
        const activeBranches = res.data || [];
        setBranches(activeBranches);
        if (!selectedBranchId && activeBranches.length > 0) {
          setSelectedBranchId(activeBranches[0].branchID);
        }
      })
      .catch((err) => {
        console.error('Failed to load branches', err);
      });
  }, [selectedBranchId, setSelectedBranchId]);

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

            <div className="delivery-review-card" style={{ marginTop: 20 }}>
              <div className="delivery-review-card__heading delivery-review-card__heading--tight">
                <h2>Chọn Chi Nhánh Giao Hàng</h2>
                <p>Đơn hàng sẽ được chuyển về chi nhánh này để chuẩn bị và giao đi.</p>
              </div>

              <div className="delivery-review-card__body">
                {branches.length === 0 ? (
                  <div style={{ color: '#6B7280' }}>Đang tải danh sách chi nhánh...</div>
                ) : (
                  <select
                    value={selectedBranchId || ''}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      border: '2px solid #E2E8F0',
                      fontSize: '1.05rem',
                      fontWeight: 600,
                      background: '#FFFFFF',
                      color: '#1C1C1C',
                      outline: 'none',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s',
                    }}
                  >
                    {branches.map((b) => (
                      <option key={b.branchID} value={b.branchID}>
                        {b.name} — {b.address}
                      </option>
                    ))}
                  </select>
                )}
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

                <div className="delivery-review-summary__grand">
                  <span>Total:</span>
                  <strong>VND {cartSummary.total.toLocaleString('vi-VN')}</strong>
                </div>
              </div>

              <div className="delivery-review-summary__actions">
                <button
                  type="button"
                  className="delivery-primary-button delivery-primary-button--full delivery-primary-button--mc"
                  disabled={!selectedBranchId}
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
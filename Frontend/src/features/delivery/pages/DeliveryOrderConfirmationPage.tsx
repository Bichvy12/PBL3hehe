import { Link, Navigate, useParams } from 'react-router-dom';
import { getDeliveryCurrentUser, getDeliveryOrderByCode, useDeliveryStore } from '../store/deliveryStore';

export function DeliveryOrderConfirmationPage() {
  const { orderCode } = useParams();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const order = useDeliveryStore((state) => getDeliveryOrderByCode(state, orderCode));

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  if (!order) {
    return <Navigate to="/delivery/account/order-history" replace />;
  }

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <section className="delivery-confirmation-card">
          <p className="delivery-page-shell__eyebrow">Payment Confirmed</p>
          <h1>Thank you. Your payment and order are confirmed.</h1>
          <p>
            Mã đơn <strong>{order.code}</strong> đã được tạo thành công. Đơn này đang ở timeline mock để mi tiếp tục test phần tracking và history.
          </p>
          <div className="delivery-confirmation-card__totals">
            <span>Total</span>
            <strong>{order.total.toLocaleString('vi-VN')}đ</strong>
          </div>
          <div className="delivery-confirmation-card__actions">
            <Link className="delivery-primary-button" to={`/delivery/order/tracking/${order.code}`}>Track Order</Link>
            <Link className="delivery-secondary-button" to="/delivery/account/order-history">Order History</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

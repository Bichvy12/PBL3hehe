import { Link, Navigate, useParams } from 'react-router-dom';
import {
  getDeliveryOrderAddress,
  getDeliveryOrderByCode,
  useDeliveryStore,
} from '../store/deliveryStore';

const statusLabels: Record<string, string> = {
  placed: 'Đã đặt',
  confirmed: 'Đã xác nhận',
  preparing: 'Đang chuẩn bị',
  delivering: 'Đang giao',
  completed: 'Hoàn tất',
  rejected: 'Từ chối',
};

export function OrderTrackingPage() {
  const { orderCode } = useParams();
  const order = useDeliveryStore((state) => getDeliveryOrderByCode(state, orderCode));
  const currentCustomerId = useDeliveryStore((state) => state.currentCustomerId);
  const selectedAddress = useDeliveryStore((state) => getDeliveryOrderAddress(state, orderCode));

  if (!order) {
    return <Navigate to="/delivery/track-order" replace />;
  }

  const backLink = currentCustomerId === order.customerId ? '/delivery/account/order-history' : '/delivery/track-order';
  const backLabel = currentCustomerId === order.customerId ? 'Back to history' : 'Back to public lookup';

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-account-content__header">
          <div>
            <p className="delivery-page-shell__eyebrow">Order Tracking</p>
            <h1>{order.code}</h1>
          </div>
          <Link className="delivery-secondary-button" to={backLink}>{backLabel}</Link>
        </div>

        <div className="delivery-tracking-layout">
          <section className="delivery-summary-card">
            <p className="delivery-summary-card__label">Timeline</p>
            <div className="delivery-timeline">
              {order.timeline.map((event) => (
                <div key={event.id} className="delivery-timeline__item">
                  <div className="delivery-timeline__dot" />
                  <div>
                    <strong>{statusLabels[event.status] ?? event.status}</strong>
                    <p>{new Date(event.time).toLocaleString('vi-VN')} • {event.actor}</p>
                    {event.note ? <small>{event.note}</small> : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="delivery-summary-card">
            <p className="delivery-summary-card__label">Order Summary</p>
            <h3>{statusLabels[order.status] ?? order.status}</h3>
            <p>{order.deliveryAddress || (selectedAddress ? `${selectedAddress.houseNumber} ${selectedAddress.street}, ${selectedAddress.ward}, ${selectedAddress.city}` : 'Địa chỉ không xác định')}</p>
            <p>ETA: {order.estimatedDeliveryTime}</p>
            <p>Total: {order.total.toLocaleString('vi-VN')}đ</p>
            <div className="delivery-order-panel__details">
              <h3>Items</h3>
              {order.items.map((item) => (
                <div key={item.id} className="delivery-order-panel__item">
                  <img src={item.image} alt={item.name} />
                  <div className="delivery-order-panel__item-copy">
                    <strong>{item.name}</strong>
                    <span>{item.quantity} × {item.unitPrice.toLocaleString('vi-VN')}đ</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

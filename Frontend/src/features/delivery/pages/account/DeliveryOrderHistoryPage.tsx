import { Link, Navigate, useNavigate } from 'react-router-dom';
import { DeliveryAccountSidebar } from '../../components/account/DeliveryAccountSidebar';
import { getDeliveryCurrentOrders, getDeliveryCurrentUser, useDeliveryStore } from '../../store/deliveryStore';

const orderStatusLabel: Record<string, string> = {
  placed: 'Đã đặt',
  confirmed: 'Đã xác nhận',
  preparing: 'Đang chuẩn bị',
  delivering: 'Đang giao',
  completed: 'Hoàn tất',
  rejected: 'Từ chối',
};

export function DeliveryOrderHistoryPage() {
  const navigate = useNavigate();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const historyOrders = useDeliveryStore(getDeliveryCurrentOrders);
  const reorder = useDeliveryStore((state) => state.reorder);

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container delivery-account-layout">
        <DeliveryAccountSidebar />

        <section className="delivery-account-content">
          <div className="delivery-account-content__header">
            <div>
              <p className="delivery-page-shell__eyebrow">My Account</p>
              <h1>Order History</h1>
            </div>
          </div>

          {historyOrders.length === 0 ? (
            <section className="delivery-empty-state">
              <h3>Mi chưa có đơn hàng nào.</h3>
              <p>Hãy vào menu, chọn địa chỉ rồi bắt đầu đơn đầu tiên.</p>
              <Link className="delivery-primary-button" to="/delivery/order/menu">Start new order</Link>
            </section>
          ) : (
            <div className="delivery-account-list">
              {historyOrders.map((order) => (
                <article key={order.id} className="delivery-account-list__item">
                  <div>
                    <h3>{order.code}</h3>
                    <p>{orderStatusLabel[order.status] ?? order.status} • {order.total.toLocaleString('vi-VN')}đ • ETA {order.estimatedDeliveryTime}</p>
                  </div>
                  <div className="delivery-account-list__actions">
                    <Link className="delivery-secondary-button" to={`/delivery/order/tracking/${order.code}`}>Track</Link>
                    <button
                      type="button"
                      className="delivery-primary-button"
                      onClick={() => {
                        reorder(order.id);
                        navigate('/delivery/order/menu');
                      }}
                    >
                      Re-order
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

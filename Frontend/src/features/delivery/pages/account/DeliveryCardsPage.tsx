import { Navigate } from 'react-router-dom';
import { DeliveryAccountSidebar } from '../../components/account/DeliveryAccountSidebar';
import { getDeliveryCurrentUser, getDeliveryUserCards, useDeliveryStore } from '../../store/deliveryStore';

export function DeliveryCardsPage() {
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const savedCards = useDeliveryStore(getDeliveryUserCards);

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
              <h1>My Cards</h1>
            </div>
          </div>
          {savedCards.length === 0 ? (
            <section className="delivery-empty-state">
              <h3>Chưa có thẻ thanh toán nào.</h3>
              <p>Bản mock hiện mới cho xem danh sách thẻ. Mi vẫn có thể checkout bằng cash hoặc wallet.</p>
            </section>
          ) : (
            <div className="delivery-account-list">
              {savedCards.map((card) => (
                <article key={card.id} className="delivery-account-list__item">
                  <div>
                    <h3>{card.brand} •••• {card.last4}{card.isDefault ? ' • Default' : ''}</h3>
                    <p>{card.cardholderName} • Expires {card.expiryMonth}/{card.expiryYear}</p>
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

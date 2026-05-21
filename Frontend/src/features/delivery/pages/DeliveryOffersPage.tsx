import { Link } from 'react-router-dom';
import { deliveryOffers } from '../data';
import { getDeliveryCurrentUser, useDeliveryStore } from '../store/deliveryStore';
import type { DeliveryOffer } from '../types';

/*
  ẢNH Ở TRANG OFFERS:
  - Không import ảnh trực tiếp tại file này.
  - Ảnh lấy từ deliveryOffers.image trong src/features/delivery/data/deliveryOffers.ts.
  - Tất cả ảnh phải nằm đúng trong public/images/... theo path đã seed.
  - Bước 4 vẫn không dùng themify icon.
*/

function getOfferAction(offer: DeliveryOffer, isSignedIn: boolean) {
  if (offer.id === 'offer-05') {
    return { label: offer.ctaLabel, href: offer.ctaHref };
  }

  if (offer.id === 'offer-04') {
    return isSignedIn
      ? { label: 'Apply voucher', href: '/delivery/order/menu' }
      : { label: offer.ctaLabel, href: offer.ctaHref };
  }

  return {
    label: offer.ctaLabel,
    href: isSignedIn ? '/delivery/order/menu' : '/delivery/menu',
  };
}

export function DeliveryOffersPage() {
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const menuLink = currentUser ? '/delivery/order/menu' : '/delivery/menu';

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-account-content__header">
          <div>
            <p className="delivery-page-shell__eyebrow">Deals</p>
            <h1>Offers</h1>
            <p className="delivery-placeholder-page__description">Hot deals đang áp dụng cho giao hàng.</p>
          </div>
          <Link className="delivery-secondary-button" to={menuLink}>Menu</Link>
        </div>

        <div className="delivery-offers-layout">
          <aside className="delivery-offers-sidebar">
            <h2 className="delivery-preview-title">Offers</h2>
            <div className="delivery-preview-list">
              {deliveryOffers.map((offer) => (
                <a key={offer.id} className="delivery-preview-list-item" href={`#${offer.id}`}>
                  <strong>{offer.title}</strong>
                  <span>{offer.highlight}</span>
                </a>
              ))}
            </div>
          </aside>

          <section className="delivery-preview-content">
            {deliveryOffers.map((offer) => {
              const action = getOfferAction(offer, Boolean(currentUser));

              return (
                <article key={offer.id} id={offer.id} className="delivery-offer-card delivery-offer-card--large">
                  <img src={offer.image} alt={offer.title} className="delivery-offer-card__image" />
                  <div className="delivery-offer-card__body">
                    <span className="delivery-offer-card__highlight">{offer.highlight}</span>
                    <h3>{offer.title}</h3>
                    <p>{offer.summary}</p>
                    <small>{offer.description}</small>
                    <div className="delivery-offer-card__footer">
                      <span>Valid until {offer.validUntil}</span>
                      <Link to={action.href}>{action.label}</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      </div>
    </main>
  );
}

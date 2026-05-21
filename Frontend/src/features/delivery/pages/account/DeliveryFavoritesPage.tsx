import { Link, Navigate, useNavigate } from 'react-router-dom';
import { DeliveryAccountSidebar } from '../../components/account/DeliveryAccountSidebar';
import { getDeliveryCurrentUser, getDeliveryFavoriteMenuItems, useDeliveryStore } from '../../store/deliveryStore';

export function DeliveryFavoritesPage() {
  const navigate = useNavigate();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const favoriteItems = useDeliveryStore(getDeliveryFavoriteMenuItems);
  const addToCart = useDeliveryStore((state) => state.addToCart);
  const toggleFavorite = useDeliveryStore((state) => state.toggleFavorite);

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
              <h1>My Favorites</h1>
            </div>
          </div>

          {favoriteItems.length === 0 ? (
            <section className="delivery-empty-state">
              <h3>Danh sách yêu thích đang trống.</h3>
              <p>Hãy thả tim món ở trang menu để quay lại đặt nhanh hơn lần sau.</p>
              <Link className="delivery-primary-button" to="/delivery/order/menu">Browse order menu</Link>
            </section>
          ) : (
            <div className="delivery-account-list">
              {favoriteItems.map((item) => (
                <article key={item.id} className="delivery-account-list__item">
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.basePrice.toLocaleString('vi-VN')}đ • {item.categoryKey}</p>
                  </div>

                  <div className="delivery-account-list__actions">
                    <button
                      type="button"
                      className="delivery-icon-button delivery-icon-button--danger"
                      onClick={() => toggleFavorite(item.id)}
                      aria-label="Remove favorite"
                      title="Remove favorite"
                    >
                      <i className="ti-trash" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      className="delivery-primary-button"
                      onClick={() => {
                        addToCart(item.id);
                        navigate('/delivery/order/menu');
                      }}
                    >
                      Add to cart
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
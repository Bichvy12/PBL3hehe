import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { DeliveryMyAccountDropdown } from './DeliveryMyAccountDropdown';
import { getDeliveryCurrentUser, getDeliveryLatestOrder, useDeliveryStore } from '../../store/deliveryStore';
import '../../pages/delivery-home-page.css';

/*
  HEADER DELIVERY DÙNG CHUNG:
  - Dùng đúng hệ class của DeliveryHomePage
  - Layout header được chia thành 6 cột đều nhau:
    1 cột brand + 5 cột nav
  - Không dùng themify icon
*/

const footerColumns = [
  {
    title: 'Menu',
    links: [
      { label: 'Promotions', to: '/delivery/offers' },
      { label: 'Public Menu', to: '/delivery/menu' },
      { label: 'Start Order', to: '/delivery/order/menu' },
    ],
  },
  {
    title: 'My Account',
    links: [
      { label: 'Order History', to: '/delivery/account/order-history' },
      { label: 'Favorites', to: '/delivery/account/favorites' },
      { label: 'Address Book', to: '/delivery/account/address-book' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Support', to: '/delivery/support' },
      { label: 'Guest Order', to: '/delivery/guest-order' },
      { label: 'Track Order', to: '/delivery/track-order' },
    ],
  },
];

function getHeaderActiveKey(pathname: string) {
  if (pathname === '/delivery' || pathname === '/delivery/home') return 'home';

  if (
    pathname === '/delivery/menu'
    || pathname.startsWith('/delivery/order/menu')
    || pathname.startsWith('/delivery/checkout')
    || pathname.startsWith('/delivery/payment')
    || pathname.startsWith('/delivery/order/confirmation')
    || pathname.startsWith('/delivery/order/tracking')
  ) {
    return 'menu';
  }

  if (pathname.startsWith('/delivery/offers')) return 'offers';
  if (pathname.startsWith('/delivery/account')) return 'account';

  if (
    pathname.startsWith('/delivery/support')
    || pathname.startsWith('/delivery/guest-order')
    || pathname.startsWith('/delivery/track-order')
  ) {
    return 'support';
  }

  return '';
}

export function DeliverySiteChrome() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const latestOrder = useDeliveryStore(getDeliveryLatestOrder);
  const openSignInModal = useDeliveryStore((state) => state.openSignInModal);
  const signOut = useDeliveryStore((state) => state.signOut);

  const activeKey = getHeaderActiveKey(location.pathname);

  const homeLink = currentUser ? '/delivery/home' : '/delivery';
  const menuLink = currentUser ? '/delivery/order/menu' : '/delivery/menu';
  const trackOrderLink = latestOrder
    ? `/delivery/order/tracking/${latestOrder.code}`
    : '/delivery/track-order';

  return (
    <>
      <div className="delivery-home-page__utility-bar">
        <div className="delivery-home-page__container delivery-home-page__utility-inner">
          <div className="delivery-home-page__utility-left">
            <button
              type="button"
              className="delivery-home-page__utility-link delivery-home-page__utility-button-reset"
            >
              English
            </button>
            <span>|</span>
            <button
              type="button"
              className="delivery-home-page__utility-link delivery-home-page__utility-button-reset"
            >
              Tiếng Việt
            </button>
          </div>

          <div className="delivery-home-page__utility-right">
            {currentUser ? (
              <>
                <button
                  type="button"
                  className="delivery-home-page__utility-link delivery-home-page__utility-link--primary delivery-home-page__utility-button-reset"
                  onClick={() => navigate('/delivery/home')}
                >
                  {currentUser.fullName}
                </button>

                <button
                  type="button"
                  className="delivery-home-page__utility-link delivery-home-page__utility-button-reset"
                  onClick={() => {
                    signOut();
                    navigate('/delivery');
                  }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                className="delivery-home-page__utility-link delivery-home-page__utility-link--primary delivery-home-page__utility-button-reset"
                onClick={() => openSignInModal('/delivery/home')}
              >
                Sign In
              </button>
            )}

            <Link className="delivery-home-page__utility-link" to="/delivery/guest-order">
              Guest Order
            </Link>

            <Link className="delivery-home-page__utility-link" to={trackOrderLink}>
              Track My Order
            </Link>
          </div>
        </div>
      </div>

      <header className="delivery-home-page__header">
        <div className="delivery-home-page__container delivery-home-page__header-inner">
          <Link className="delivery-home-page__brand" to={homeLink}>
            <span className="delivery-home-page__brand-mark">VNL</span>
            <span className="delivery-home-page__brand-name">
              <span className="delivery-home-page__brand-name-accent">FastFood</span>
            </span>
          </Link>

          <nav className="delivery-home-page__nav" aria-label="Delivery navigation">
            <NavLink
              to={homeLink}
              end
              className={`delivery-home-page__nav-item${activeKey === 'home' ? ' delivery-home-page__nav-item--active' : ''}`}
            >
              🏠 <span>Home</span>
            </NavLink>

            <NavLink
              to={menuLink}
              className={`delivery-home-page__nav-item${activeKey === 'menu' ? ' delivery-home-page__nav-item--active' : ''}`}
            >
              🍔 <span>Menu</span>
            </NavLink>

            <NavLink
              to="/delivery/offers"
              className={`delivery-home-page__nav-item${activeKey === 'offers' ? ' delivery-home-page__nav-item--active' : ''}`}
            >
              🏷️ <span>Offers</span>
            </NavLink>

            {currentUser ? (
              <DeliveryMyAccountDropdown active={activeKey === 'account'} />
            ) : (
              <button
                type="button"
                className={`delivery-home-page__nav-item${activeKey === 'account' ? ' delivery-home-page__nav-item--active' : ''}`}
                onClick={() => openSignInModal('/delivery/home')}
              >
                👤 <span>My Account</span>
              </button>
            )}

            <NavLink
              to="/delivery/support"
              className={`delivery-home-page__nav-item${activeKey === 'support' ? ' delivery-home-page__nav-item--active' : ''}`}
            >
              ☎ <span>Support</span>
            </NavLink>
          </nav>
        </div>
      </header>
    </>
  );
}

export function DeliverySiteFooter() {
  return (
    <footer className="delivery-site-chrome__footer">
      <div className="delivery-home-page__container delivery-site-chrome__footer-grid">
        {footerColumns.map((column) => (
          <section key={column.title}>
            <h3 className="delivery-site-chrome__footer-title">{column.title}</h3>
            <div className="delivery-site-chrome__footer-links">
              {column.links.map((link) => (
                <NavLink key={link.to} className="delivery-site-chrome__footer-link" to={link.to}>
                  {link.label}
                </NavLink>
              ))}
            </div>
          </section>
        ))}

        <section>
          <h3 className="delivery-site-chrome__footer-title">Follow Us</h3>
          <div className="delivery-site-chrome__footer-links">
            <span className="delivery-site-chrome__footer-text">Facebook</span>
            <span className="delivery-site-chrome__footer-text">YouTube</span>
            <span className="delivery-site-chrome__footer-text">Instagram</span>
          </div>
        </section>
      </div>
    </footer>
  );
}
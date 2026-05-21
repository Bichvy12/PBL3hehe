import { NavLink } from 'react-router-dom';
import { getDeliveryLatestOrder, useDeliveryStore } from '../../store/deliveryStore';

const accountSidebarLinks = [
  { label: 'Order History', to: '/delivery/account/order-history' },
  { label: 'My Favorites', to: '/delivery/account/favorites' },
  { label: 'Address Book', to: '/delivery/account/address-book' },
  { label: 'My Cards', to: '/delivery/account/cards' },
  { label: 'Account Settings', to: '/delivery/account/settings' },
];

export function DeliveryAccountSidebar() {
  const latestOrder = useDeliveryStore(getDeliveryLatestOrder);

  return (
    <aside className="delivery-account-sidebar">
      <h3 className="delivery-account-sidebar__title">My Account</h3>
      <nav className="delivery-account-sidebar__nav">
        {latestOrder ? (
          <NavLink
            to={`/delivery/order/tracking/${latestOrder.code}`}
            className={({ isActive }) => `delivery-account-sidebar__link${isActive ? ' delivery-account-sidebar__link--active' : ''}`}
          >
            Track Latest Order
          </NavLink>
        ) : null}
        {accountSidebarLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `delivery-account-sidebar__link${isActive ? ' delivery-account-sidebar__link--active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

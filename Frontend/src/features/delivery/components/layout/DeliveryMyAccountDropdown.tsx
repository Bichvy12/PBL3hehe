import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { getDeliveryLatestOrder, useDeliveryStore } from '../../store/deliveryStore';

type DeliveryMyAccountDropdownProps = {
  active?: boolean;
};

export function DeliveryMyAccountDropdown({
  active = false,
}: DeliveryMyAccountDropdownProps) {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);

  const latestOrder = useDeliveryStore(getDeliveryLatestOrder);
  const signOut = useDeliveryStore((state) => state.signOut);

  const trackOrderLink = useMemo(() => {
    return latestOrder
      ? `/delivery/order/tracking/${latestOrder.code}`
      : '/delivery/track-order';
  }, [latestOrder]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current) return;
      if (rootRef.current.contains(event.target as Node)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <div className="delivery-account-dropdown" ref={rootRef}>
      <button
        type="button"
        className={`delivery-home-page__nav-item${active || open ? ' delivery-home-page__nav-item--active' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span aria-hidden="true">👤</span>
        <span>My Account</span>
        <span className="delivery-account-dropdown__caret" aria-hidden="true">
          ▾
        </span>
      </button>

      {open ? (
        <div className="delivery-account-dropdown__menu" role="menu">
          <NavLink
            to={trackOrderLink}
            className="delivery-account-dropdown__item"
            role="menuitem"
            onClick={closeMenu}
          >
            Track Order
          </NavLink>

          <NavLink
            to="/delivery/account/order-history"
            className="delivery-account-dropdown__item"
            role="menuitem"
            onClick={closeMenu}
          >
            Order History
          </NavLink>

          <NavLink
            to="/delivery/account/favorites"
            className="delivery-account-dropdown__item"
            role="menuitem"
            onClick={closeMenu}
          >
            My Favorites
          </NavLink>

          <NavLink
            to="/delivery/account/address-book"
            className="delivery-account-dropdown__item"
            role="menuitem"
            onClick={closeMenu}
          >
            Address Book
          </NavLink>

          <NavLink
            to="/delivery/account/cards"
            className="delivery-account-dropdown__item"
            role="menuitem"
            onClick={closeMenu}
          >
            My Cards
          </NavLink>

          <NavLink
            to="/delivery/account/settings"
            className="delivery-account-dropdown__item"
            role="menuitem"
            onClick={closeMenu}
          >
            Account Settings
          </NavLink>

          <button
            type="button"
            className="delivery-account-dropdown__item delivery-account-dropdown__item--danger"
            onClick={() => {
              closeMenu();
              signOut();
              navigate('/delivery');
            }}
          >
            Sign Out
          </button>
        </div>
      ) : null}
    </div>
  );
}
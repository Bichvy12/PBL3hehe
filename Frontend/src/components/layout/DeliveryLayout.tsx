import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  DeliverySiteChrome,
  DeliverySiteFooter,
} from '../../features/delivery/components/layout/DeliverySiteChrome';
import { DeliverySignInModal } from '../../features/delivery/components/auth/DeliverySignInModal';
import { useDeliveryStore } from '../../features/delivery/store/deliveryStore';

const rawFooterLessRoutes = new Set(['/delivery']);

export function DeliveryLayout() {
  const location = useLocation();
  const hideFooter = rawFooterLessRoutes.has(location.pathname);

  const hydratePublicMenu = useDeliveryStore((state) => state.hydratePublicMenu);
  const hydrateCustomerData = useDeliveryStore((state) => state.hydrateCustomerData);
  const currentCustomerId = useDeliveryStore((state) => state.currentCustomerId);

  useEffect(() => {
    hydratePublicMenu();
  }, [hydratePublicMenu]);

  useEffect(() => {
    if (currentCustomerId) {
      hydrateCustomerData();
    }
  }, [currentCustomerId, hydrateCustomerData]);

  return (
    <div className="delivery-layout">
      <DeliverySiteChrome />
      <div className="delivery-layout__content">
        <Outlet />
      </div>
      {hideFooter ? null : <DeliverySiteFooter />}
      <DeliverySignInModal />
    </div>
  );
}

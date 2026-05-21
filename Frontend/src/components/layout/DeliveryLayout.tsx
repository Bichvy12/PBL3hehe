import { Outlet, useLocation } from 'react-router-dom';
import {
  DeliverySiteChrome,
  DeliverySiteFooter,
} from '../../features/delivery/components/layout/DeliverySiteChrome';
import { DeliverySignInModal } from '../../features/delivery/components/auth/DeliverySignInModal';

const rawFooterLessRoutes = new Set(['/delivery']);

export function DeliveryLayout() {
  const location = useLocation();
  const hideFooter = rawFooterLessRoutes.has(location.pathname);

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

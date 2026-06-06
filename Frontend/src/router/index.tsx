import { Navigate, createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { StaffLayout } from '../components/layout/StaffLayout';
import { DeliveryLayout } from '../components/layout/DeliveryLayout';

import { LandingPage } from '../features/home/pages/LandingPage';
import { StaffLoginPage } from '../features/auth/pages/StaffLoginPage';
import { StaffProfilePage } from '../features/auth/pages/StaffProfilePage';
import { PosPage } from '../features/pos/pages/PosPage';
import { OnlineOrdersPage } from '../features/online-orders/pages/OnlineOrdersPage';
import { ShiftSummaryPage } from '../features/shifts/pages/ShiftSummaryPage';
import { MockPaymentPage } from '../features/pos/pages/MockPaymentPage';

import { DeliveryHomePage } from '../features/delivery/pages/DeliveryHomePage';
import { DeliveryOffersPage } from '../features/delivery/pages/DeliveryOffersPage';
import { DeliveryRegisterPage } from '../features/delivery/pages/DeliveryRegisterPage';
import { DeliveryForgotPasswordPage } from '../features/delivery/pages/DeliveryForgotPasswordPage';
import { DeliverySupportPage } from '../features/delivery/pages/DeliverySupportPage';
import { DeliveryGuestOrderPage } from '../features/delivery/pages/DeliveryGuestOrderPage';
import { DeliveryTrackOrderLookupPage } from '../features/delivery/pages/DeliveryTrackOrderLookupPage';
import { DeliveryAuthenticatedHomePage } from '../features/delivery/pages/DeliveryAuthenticatedHomePage';
import { DeliveryOrderMenuPage } from '../features/delivery/pages/DeliveryOrderMenuPage';
import { DeliveryOrderConfirmationPage } from '../features/delivery/pages/DeliveryOrderConfirmationPage';
import { MenuPage } from '../features/delivery/pages/MenuPage';
import { CheckoutPage } from '../features/delivery/pages/CheckoutPage';
import { DeliveryPaymentPage } from '../features/delivery/pages/DeliveryPaymentPage';
import { OrderTrackingPage } from '../features/delivery/pages/OrderTrackingPage';
import { DeliveryOrderHistoryPage } from '../features/delivery/pages/account/DeliveryOrderHistoryPage';
import { DeliveryFavoritesPage } from '../features/delivery/pages/account/DeliveryFavoritesPage';
import { DeliveryAddressBookPage } from '../features/delivery/pages/account/DeliveryAddressBookPage';
import { DeliveryAddressFormPage } from '../features/delivery/pages/account/DeliveryAddressFormPage';
import { DeliveryCardsPage } from '../features/delivery/pages/account/DeliveryCardsPage';
import { DeliverySettingsPage } from '../features/delivery/pages/account/DeliverySettingsPage';
import { DeliveryRouteErrorPage } from '../features/delivery/pages/shared/DeliveryRouteErrorPage';
import { StoreManagerLayout } from '../features/store-manager/components/StoreManagerLayout';
import { StoreManagerDashboardPage } from '../features/store-manager/pages/StoreManagerDashboardPage';
import { StoreManagerEmployeesPage } from '../features/store-manager/pages/StoreManagerEmployeesPage';
import { StoreManagerOrdersPage } from '../features/store-manager/pages/StoreManagerOrdersPage';
import { StoreManagerBranchMenuPage } from '../features/store-manager/pages/StoreManagerBranchMenuPage';
import { StoreManagerAnalyticsPage } from '../features/store-manager/pages/StoreManagerAnalyticsPage';
import { StoreManagerInventoryPage } from '../features/store-manager/pages/StoreManagerInventoryPage';
import { StoreManagerCustomersPage } from '../features/store-manager/pages/StoreManagerCustomersPage';
import { OperationsDirectorLayout } from '../features/operations-director/components/OperationsDirectorLayout';
import { OperationsDirectorDashboardPage } from '../features/operations-director/pages/OperationsDirectorDashboardPage';
import { OperationsDirectorBranchesPage } from '../features/operations-director/pages/OperationsDirectorBranchesPage';
import { OperationsDirectorMasterMenuPage } from '../features/operations-director/pages/OperationsDirectorMasterMenuPage';
import { OperationsDirectorSupplyMasterPage } from '../features/operations-director/pages/OperationsDirectorSupplyMasterPage';
import { OperationsDirectorSupplyApprovalPage } from '../features/operations-director/pages/OperationsDirectorSupplyApprovalPage';
import { OperationsDirectorReportsPage } from '../features/operations-director/pages/OperationsDirectorReportsPage';
import { OperationsDirectorPromotionsPage } from '../features/operations-director/pages/OperationsDirectorPromotionsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [{ index: true, element: <LandingPage /> }],
  },
  {
    path: '/pay-mock',
    element: <MockPaymentPage />,
  },
  {
    path: '/staff',
    element: <StaffLayout />,
    children: [
      { path: 'login', element: <StaffLoginPage /> },
      { path: 'pos', element: <PosPage /> },
      { path: 'online-orders', element: <OnlineOrdersPage /> },
      { path: 'shifts', element: <ShiftSummaryPage /> },
      { path: 'settings', element: <Navigate to="/staff/pos" replace /> },
      { path: 'profile', element: <StaffProfilePage /> },
      {
        path: 'manager',
        element: <StoreManagerLayout />,
        children: [
          { index: true, element: <StoreManagerDashboardPage /> },
          { path: 'dashboard', element: <StoreManagerDashboardPage /> },
          { path: 'employees', element: <StoreManagerEmployeesPage /> },
          { path: 'orders', element: <StoreManagerOrdersPage /> },
          { path: 'menu', element: <StoreManagerBranchMenuPage /> },
          { path: 'analytics', element: <StoreManagerAnalyticsPage /> },
          { path: 'inventory', element: <StoreManagerInventoryPage /> },
          { path: 'customers', element: <StoreManagerCustomersPage /> },
          { path: 'profile', element: <StaffProfilePage /> },
        ],
      },
      {
        path: 'operations',
        element: <OperationsDirectorLayout />,
        children: [
          { index: true, element: <OperationsDirectorDashboardPage /> },
          { path: 'dashboard', element: <OperationsDirectorDashboardPage /> },
          { path: 'branches', element: <OperationsDirectorBranchesPage /> },
          { path: 'master-menu', element: <OperationsDirectorMasterMenuPage /> },
          { path: 'supply-master', element: <OperationsDirectorSupplyMasterPage /> },
          { path: 'supply-approval', element: <OperationsDirectorSupplyApprovalPage /> },
          { path: 'reports', element: <OperationsDirectorReportsPage /> },
          { path: 'promotions', element: <OperationsDirectorPromotionsPage /> },
          { path: 'access-policy', element: <Navigate to="/staff/operations/dashboard" replace /> },
          { path: 'profile', element: <StaffProfilePage /> },
        ],
      },
    ],
  },
  {
    path: '/delivery',
    element: <DeliveryLayout />,
    errorElement: <DeliveryRouteErrorPage />,
    children: [
      { index: true, element: <DeliveryHomePage /> },
      { path: 'offers', element: <DeliveryOffersPage /> },
      { path: 'menu', element: <MenuPage /> },
      { path: 'register', element: <DeliveryRegisterPage /> },
      { path: 'forgot-password', element: <DeliveryForgotPasswordPage /> },
      { path: 'support', element: <DeliverySupportPage /> },
      { path: 'guest-order', element: <DeliveryGuestOrderPage /> },
      { path: 'track-order', element: <DeliveryTrackOrderLookupPage /> },
      { path: 'home', element: <DeliveryAuthenticatedHomePage /> },
      { path: 'order/menu', element: <DeliveryOrderMenuPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'payment', element: <DeliveryPaymentPage /> },
      { path: 'order/confirmation/:orderCode', element: <DeliveryOrderConfirmationPage /> },
      { path: 'order/tracking/:orderCode', element: <OrderTrackingPage /> },
      { path: 'account/order-history', element: <DeliveryOrderHistoryPage /> },
      { path: 'account/favorites', element: <DeliveryFavoritesPage /> },
      { path: 'account/address-book', element: <DeliveryAddressBookPage /> },
      { path: 'account/address-book/new', element: <DeliveryAddressFormPage /> },
      { path: 'account/address-book/:addressId/edit', element: <DeliveryAddressFormPage /> },
      { path: 'account/cards', element: <DeliveryCardsPage /> },
      { path: 'account/settings', element: <DeliverySettingsPage /> },
    ],
  },
]);

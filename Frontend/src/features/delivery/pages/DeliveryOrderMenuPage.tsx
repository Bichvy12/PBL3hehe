import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { deliveryApi } from '../api/deliveryApi';
import { DeliveryOrderSummaryPanel } from '../components/cart/DeliveryOrderSummaryPanel';
import { DeliveryMenuProductCard } from '../components/menu/DeliveryMenuProductCard';
import { DeliveryOrderFlowStepper } from '../components/order/DeliveryOrderFlowStepper';
import {
  getDeliveryCurrentUser,
  getDeliveryFavoriteIds,
  getDeliverySelectedAddress,
  getDeliveryUserAddresses,
  useDeliveryStore,
} from '../store/deliveryStore';

/*
  ẢNH SẢN PHẨM TRANG ORDER MENU:
  - Không import ảnh trực tiếp ở file này.
  - Ảnh đang đi từ deliveryMenuItems -> item.image -> public/images/...
  - Nếu đổi ảnh, sửa path trong src/features/delivery/data/deliveryMenuItems.ts
  - Không dùng themify icon ở file này.
*/

export function DeliveryOrderMenuPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pageToast, setPageToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const selectedAddress = useDeliveryStore(getDeliverySelectedAddress);
  const favoriteIds = useDeliveryStore(getDeliveryFavoriteIds);
  const userAddresses = useDeliveryStore(getDeliveryUserAddresses);
  const selectedCategory = useDeliveryStore((state) => state.selectedCategory);
  const deliveryTimeLabel = useDeliveryStore((state) => state.deliveryTimeLabel);
  const cartItems = useDeliveryStore((state) => state.cartItems);
  const setSelectedAddress = useDeliveryStore((state) => state.setSelectedAddress);
  const setSelectedCategory = useDeliveryStore((state) => state.setSelectedCategory);
  const addToCart = useDeliveryStore((state) => state.addToCart);
  const toggleFavorite = useDeliveryStore((state) => state.toggleFavorite);
  const categories = useDeliveryStore((state) => state.categories);
  const menuItems = useDeliveryStore((state) => state.menuItems);

  const [branches, setBranches] = useState<any[]>([]);
  const selectedBranchId = useDeliveryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDeliveryStore((state) => state.setSelectedBranchId);

  useEffect(() => {
    deliveryApi.getBranches()
      .then((res) => {
        const activeBranches = res.data || [];
        setBranches(activeBranches);
        if (!selectedBranchId && activeBranches.length > 0) {
          setSelectedBranchId(activeBranches[0].branchID);
        }
      })
      .catch((err) => {
        console.error('Failed to load branches', err);
      });
  }, [selectedBranchId, setSelectedBranchId]);

  useEffect(() => {
    const toastMessage = (location.state as { toastMessage?: string } | null)?.toastMessage;

    if (!toastMessage) return;

    setPageToast(toastMessage);
    setToastVisible(true);

    const hideTimer = window.setTimeout(() => {
      setToastVisible(false);
    }, 3000);

    const clearTimer = window.setTimeout(() => {
      setPageToast('');
      navigate(location.pathname, { replace: true, state: {} });
    }, 3300);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
    };
  }, [location.pathname, location.state, navigate]);

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  const filteredItems = menuItems.filter(
    (item) => selectedCategory === 'all' || item.categoryKey === selectedCategory
  );

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        {pageToast ? (
          <div
            className={`delivery-inline-toast${toastVisible ? ' delivery-inline-toast--show' : ' delivery-inline-toast--hide'}`}
            role="status"
            aria-live="polite"
          >
            {pageToast}
          </div>
        ) : null}

        <div className="delivery-breadcrumb">
          Menu <span>/</span> Customize Order
        </div>

        <div className="delivery-page-shell__topbar">
          <DeliveryOrderFlowStepper stage={2} />
        </div>

        {!selectedAddress ? (
          <section className="delivery-inline-banner">
            <div>
              <strong>Mi chưa có địa chỉ giao hàng mặc định.</strong>
              <p>Flow chuẩn là chọn hoặc thêm Delivery Address trước, rồi mới chọn món và review order.</p>
            </div>
            <Link className="delivery-primary-button" to="/delivery/account/address-book/new">
              Add delivery address
            </Link>
          </section>
        ) : null}

        <div className="delivery-order-layout">
          <aside className="delivery-category-sidebar">
            <h2 className="delivery-category-sidebar__title">Regular</h2>

            <button
              type="button"
              className={`delivery-category-sidebar__item${
                selectedCategory === 'all' ? ' delivery-category-sidebar__item--active' : ''
              }`}
              onClick={() => setSelectedCategory('all')}
            >
              All
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`delivery-category-sidebar__item${
                  selectedCategory === category.key ? ' delivery-category-sidebar__item--active' : ''
                }`}
                onClick={() => setSelectedCategory(category.key)}
              >
                {category.name}
              </button>
            ))}
          </aside>

          <section className="delivery-product-section">
            <header className="delivery-product-section__header">
              <div>
                <p className="delivery-product-section__eyebrow">Customize Order</p>
                <h1>
                  {selectedCategory === 'all'
                    ? 'All Menu'
                    : categories.find((category) => category.key === selectedCategory)?.name ?? 'Menu'}
                </h1>
              </div>

              <div className="delivery-product-section__summary">
                <span>{filteredItems.length} items</span>
                <span>{selectedAddress ? deliveryTimeLabel : 'Address required'}</span>
                <span>{cartItems.length} items in bag</span>
              </div>
            </header>

            <div className="delivery-product-grid">
              {filteredItems.map((item) => (
                <DeliveryMenuProductCard
                  key={item.id}
                  item={item}
                  isFavorite={favoriteIds.has(item.id)}
                  onAdd={addToCart}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', position: 'sticky', top: 94 }}>
            {/* Chi Nhánh */}
            <div className="delivery-address-chip" style={{ width: '100%' }}>
              <strong>Chi Nhánh</strong>
              <select
                className="delivery-address-chip__select"
                value={selectedBranchId || ''}
                onChange={(event) => setSelectedBranchId(event.target.value)}
                disabled={branches.length === 0}
              >
                {branches.length === 0 ? <option value="">Đang tải chi nhánh...</option> : null}
                {branches.map((b) => (
                  <option key={b.branchID} value={b.branchID}>
                    {b.name}
                  </option>
                ))}
              </select>
              <span>Vận chuyển từ chi nhánh</span>
            </div>

            {/* Delivery Address */}
            <div className="delivery-address-chip" style={{ width: '100%' }}>
              <strong>Delivery Address</strong>
              <select
                className="delivery-address-chip__select"
                value={selectedAddress?.id ?? ''}
                onChange={(event) => setSelectedAddress(event.target.value)}
                disabled={userAddresses.length === 0}
              >
                {userAddresses.length === 0 ? <option value="">Chưa có địa chỉ</option> : null}
                {userAddresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {address.label} - {address.houseNumber} {address.street}
                  </option>
                ))}
              </select>
              <span>{deliveryTimeLabel}</span>
            </div>

            {/* My Order Summary */}
            <DeliveryOrderSummaryPanel
              primaryActionLabel="Review Order"
              primaryActionTo="/delivery/checkout"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
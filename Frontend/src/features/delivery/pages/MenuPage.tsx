import { useMemo, useState } from 'react';
import { useDeliveryStore } from '../store/deliveryStore';
import type { DeliveryCategoryKey } from '../types';

/*
  ẢNH DÙNG Ở PUBLIC MENU:
  - Không import ảnh trực tiếp
  - Dùng ảnh public qua đường dẫn:
    /images/delivery/processDelivery.jpg
*/

const previewLimit = 9;

export function MenuPage() {
  const categories = useDeliveryStore((state) => state.categories);
  const storeMenuItems = useDeliveryStore((state) => state.menuItems);
  const [activeCategory, setActiveCategory] = useState<DeliveryCategoryKey | 'all'>('all');
  const openSignInModal = useDeliveryStore((state) => state.openSignInModal);

  const menuItems = useMemo(() => {
    const items = activeCategory === 'all'
      ? storeMenuItems
      : storeMenuItems.filter((item) => item.categoryKey === activeCategory);

    return items.slice(0, previewLimit);
  }, [activeCategory, storeMenuItems]);

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <section className="delivery-public-menu__process-visual" aria-label="Delivery process visual">
          <img
            src="/images/delivery/processDelivery.jpg"
            alt="VNL FastFood delivery process"
          />

          <div className="delivery-public-menu__process-actions">
            <button
              type="button"
              className="delivery-primary-button"
              onClick={() => openSignInModal('/delivery/order/menu')}
            >
              Start to order
            </button>
          </div>
        </section>

        <div className="delivery-preview-grid delivery-preview-grid--menu">
          <aside className="delivery-preview-sidebar">
            <h3 className="delivery-preview-title">Categories</h3>

            <div className="delivery-public-menu__category-list">
              <button
                type="button"
                className={`delivery-public-menu__category${activeCategory === 'all' ? ' delivery-public-menu__category--active' : ''}`}
                onClick={() => setActiveCategory('all')}
              >
                All Menu
              </button>

              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`delivery-public-menu__category${activeCategory === category.key ? ' delivery-public-menu__category--active' : ''}`}
                  onClick={() => setActiveCategory(category.key)}
                >
                  <strong>{category.name}</strong>
                  <span>{category.description}</span>
                </button>
              ))}
            </div>
          </aside>

          <section className="delivery-menu-preview">
            {menuItems.map((item) => (
              <article key={item.id} className="delivery-menu-preview__card">
                <img src={item.image} alt={item.name} className="delivery-menu-preview__image" />

                <div className="delivery-menu-preview__body">
                  <div className="delivery-menu-preview__meta">
                    <span>{item.badge ?? 'menu'}</span>
                    <strong>{item.basePrice.toLocaleString('vi-VN')}đ</strong>
                  </div>

                  <h3>{item.name}</h3>
                  <p>{item.description}</p>

                  <div className="delivery-menu-preview__actions">
                  <button
                   type="button"
                   className="delivery-secondary-button"
                   onClick={() => openSignInModal('/delivery/order/menu')}
                   >
                  Add after sign in
                 </button>
                 </div>
                </div>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
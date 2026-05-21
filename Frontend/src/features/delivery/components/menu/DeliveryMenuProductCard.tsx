import type { DeliveryMenuItem } from '../../types';

interface DeliveryMenuProductCardProps {
  item: DeliveryMenuItem;
  isFavorite: boolean;
  onAdd: (menuItemId: string) => void;
  onToggleFavorite: (menuItemId: string) => void;
}

/*
  ẢNH SẢN PHẨM:
  - Không import ảnh bằng import statement ở file này.
  - Ảnh đang được đọc từ item.image trong mock data.
  - Các file ảnh phải nằm trong public/images/... đúng path đã seed ở src/features/delivery/data/deliveryMenuItems.ts
  - Bước 3 không dùng themify icon. Badge/favorite đang dùng text + ký tự đơn giản để tránh thêm dependency icon.
*/

export function DeliveryMenuProductCard({ item, isFavorite, onAdd, onToggleFavorite }: DeliveryMenuProductCardProps) {
  return (
    <article className="delivery-product-card">
      <div className="delivery-product-card__image-wrap">
        <img src={item.image} alt={item.name} className="delivery-product-card__image" />
        {item.badge ? <span className="delivery-product-card__badge">{item.badge}</span> : null}
      </div>

      <div className="delivery-product-card__body">
        <div className="delivery-product-card__header">
          <h3>{item.name}</h3>
          <button
            type="button"
            className={`delivery-product-card__favorite${isFavorite ? ' delivery-product-card__favorite--active' : ''}`}
            onClick={() => onToggleFavorite(item.id)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            ♥
          </button>
        </div>

        <p className="delivery-product-card__description">{item.description}</p>

        <div className="delivery-product-card__price-row">
          <div>
            {item.originalPrice ? <div className="delivery-product-card__original">{item.originalPrice.toLocaleString('vi-VN')}đ</div> : null}
            <strong>{item.basePrice.toLocaleString('vi-VN')}đ</strong>
            <div className="delivery-product-card__from">From VND {item.basePrice.toLocaleString('vi-VN')}</div>
          </div>

          <button type="button" className="delivery-add-button" onClick={() => onAdd(item.id)}>
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

import type { Product } from '../../../types';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      style={{
        border: '1px solid #ECECEC',
        background: '#FFFFFF',
        borderRadius: 18,
        overflow: 'hidden',
        padding: 0,
        cursor: 'pointer',
        boxShadow: '0 10px 22px rgba(28, 28, 28, 0.06)',
        textAlign: 'left',
        transition: 'transform 0.15s ease',
      }}
    >
      <div style={{ position: 'relative' }}>
        <img
          src={product.image}
          alt={product.name}
          style={{
            width: '100%',
            height: 168,
            objectFit: 'cover',
            display: 'block',
          }}
        />

        {product.badge ? (
          <span
            style={{
              position: 'absolute',
              right: 12,
              top: 12,
              minHeight: 26,
              padding: '0 10px',
              borderRadius: 999,
              background: '#FFF1C7',
              color: '#A16207',
              fontSize: '0.76rem',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              boxShadow: '0 8px 18px rgba(0, 0, 0, 0.08)',
            }}
          >
            {product.badge}
          </span>
        ) : null}
      </div>

      <div style={{ padding: 16 }}>
        <h3
          style={{
            margin: '0 0 10px',
            fontSize: '1.05rem',
            fontWeight: 800,
            color: '#1C1C1C',
            minHeight: 48,
          }}
        >
          {product.name}
        </h3>

        <p
          style={{
            margin: '0 0 14px',
            color: '#6B7280',
            lineHeight: 1.55,
            minHeight: 50,
            fontSize: '0.92rem',
          }}
        >
          {product.description}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div
            style={{
              color: '#DA291C',
              fontWeight: 900,
              fontSize: '1.2rem',
            }}
          >
            {new Intl.NumberFormat('vi-VN').format(product.price)}đ
          </div>

          <span
            style={{
              minHeight: 34,
              padding: '0 12px',
              borderRadius: 12,
              background: '#DA291C',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              fontWeight: 800,
              fontSize: '0.88rem',
            }}
          >
            Thêm
          </span>
        </div>
      </div>
    </button>
  );
}
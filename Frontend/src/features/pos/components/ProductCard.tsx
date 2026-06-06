import type { Product } from '../../../types';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <>
      <style>{`
        .pos-product-card {
          border: 1px solid #ECECEC;
          background: #FFFFFF;
          border-radius: 18px;
          overflow: hidden;
          padding: 0;
          cursor: pointer;
          box-shadow: 0 10px 22px rgba(28, 28, 28, 0.04);
          text-align: left;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          height: 100%;
          width: 100%;
        }
        .pos-product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(28, 28, 28, 0.12);
          border-color: #DA291C;
        }
        .pos-product-card:hover .pos-product-image {
          transform: scale(1.05);
        }
        .pos-product-card:active {
          transform: translateY(-2px);
        }
      `}</style>
      <button
        type="button"
        onClick={() => onAdd(product)}
        className="pos-product-card"
      >
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
          <img
            src={product.image}
            alt={product.name}
            className="pos-product-image"
            style={{
              width: '100%',
              height: 168,
              objectFit: 'cover',
              display: 'block',
              transition: 'transform 0.3s ease',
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
                zIndex: 2,
              }}
            >
              {product.badge}
            </span>
          ) : null}
        </div>

        <div
          style={{
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <h3
            style={{
              margin: '0 0 8px',
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#1C1C1C',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minHeight: '2.6em',
              lineHeight: 1.3,
            }}
          >
            {product.name}
          </h3>

          <p
            style={{
              margin: '0 0 16px',
              color: '#6B7280',
              lineHeight: 1.45,
              fontSize: '0.9rem',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minHeight: '4.35em',
              flexGrow: 1,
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
              marginTop: 'auto',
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
    </>
  );
}
import React from 'react';
import type { Product, ProductCategory } from '../../../types';
import { ProductCard } from './ProductCard';

type PosCategory = 'all' | ProductCategory;

type ProductGridProps = {
  products: Product[];
  activeCategory: PosCategory;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onAddProduct: (product: Product) => void;
};

const categoryLabels: Record<PosCategory, string> = {
  all: 'Tất cả sản phẩm',
  burger: 'Burger',
  'fried-chicken': 'Gà rán',
  fries: 'Khoai tây',
  combo: 'Combo',
  drink: 'Nước uống',
  coffee: 'Cafe',
  dessert: 'Tráng miệng',
  breakfast: 'Bữa sáng',
};

export function ProductGrid({
  products,
  activeCategory,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onAddProduct,
}: ProductGridProps) {
  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onSearchSubmit();
    }
  };

  return (
    <section
      style={{
        flex: 1,
        background: '#FFFFFF',
        borderRadius: 22,
        boxShadow: '0 14px 30px rgba(28, 28, 28, 0.08)',
        padding: 18,
        minHeight: 560,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 18,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flex: 1,
            minWidth: 260,
          }}
        >
          <input
            type="text"
            placeholder="Tìm món ăn..."
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            style={{
              width: '100%',
              maxWidth: 420,
              height: 54,
              borderRadius: 16,
              border: '1px solid #E5E7EB',
              background: '#F9FAFB',
              padding: '0 18px',
              fontSize: '1rem',
              outline: 'none',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            style={toolButtonStyle}
            onClick={onSearchSubmit}
            title="Tìm kiếm món ăn"
            aria-label="Tìm kiếm món ăn"
          >
            🔍
          </button>

          <button type="button" style={toolButtonStyle}>
            🔔
          </button>

          <button type="button" style={toolButtonStyle}>
            ⚙️
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <h2
          style={{
            margin: '0 0 8px',
            fontSize: '2.5rem',
            lineHeight: 1,
            fontWeight: 900,
            color: '#1C1C1C',
          }}
        >
          {categoryLabels[activeCategory]}
        </h2>

        <p
          style={{
            margin: 0,
            color: '#6B7280',
            fontSize: '1.02rem',
          }}
        >
          Select items to add to the current order
        </p>
      </div>

      {products.length === 0 ? (
        <div
          style={{
            flex: 1,
            minHeight: 320,
            borderRadius: 18,
            border: '1px dashed #D1D5DB',
            background: '#FAFAFA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 10,
            color: '#6B7280',
            textAlign: 'center',
            padding: 20,
          }}
        >
          <div style={{ fontSize: '3rem' }}>🍟</div>
          <div style={{ fontWeight: 800, color: '#1C1C1C' }}>
            Không tìm thấy món phù hợp
          </div>
          <div>Hãy thử nhập từ khóa khác hoặc chuyển sang danh mục khác.</div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 18,
          }}
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={onAddProduct} />
          ))}
        </div>
      )}
    </section>
  );
}

const toolButtonStyle: React.CSSProperties = {
  width: 50,
  height: 50,
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  fontSize: '1.1rem',
  cursor: 'pointer',
};
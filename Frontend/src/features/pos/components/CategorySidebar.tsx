import type { ProductCategory } from '../../../types';

type PosCategory = 'all' | ProductCategory;

type CategorySidebarProps = {
  activeCategory: PosCategory;
  onChangeCategory: (category: PosCategory) => void;
};

const categories: Array<{ value: PosCategory; label: string; icon: string }> = [
  { value: 'all', label: 'Tất cả', icon: '🧩' },
  { value: 'burger', label: 'Burger', icon: '🍔' },
  { value: 'fried-chicken', label: 'Gà rán', icon: '🍗' },
  { value: 'fries', label: 'Khoai tây', icon: '🍟' },
  { value: 'combo', label: 'Combo', icon: '🥡' },
  { value: 'drink', label: 'Nước uống', icon: '🥤' },
  { value: 'coffee', label: 'Cafe', icon: '☕' },
  { value: 'dessert', label: 'Tráng miệng', icon: '🍰' },
  { value: 'breakfast', label: 'Bữa sáng', icon: '🍳' },
];

export function CategorySidebar({
  activeCategory,
  onChangeCategory,
}: CategorySidebarProps) {
  return (
    <aside
      style={{
        width: 170,
        background: '#FFFFFF',
        borderRadius: 22,
        boxShadow: '0 12px 28px rgba(28, 28, 28, 0.08)',
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxHeight: 'calc(100vh - 140px)',
        overflowY: 'auto',
      }}
    >
      {categories.map((category) => {
        const active = activeCategory === category.value;

        return (
          <button
            key={category.value}
            type="button"
            onClick={() => onChangeCategory(category.value)}
            style={{
              minHeight: 68,
              borderRadius: 16,
              border: active ? '1px solid #DA291C' : '1px solid #E5E7EB',
              background: active ? '#FFF5F2' : '#F9FAFB',
              color: active ? '#DA291C' : '#1C1C1C',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <span style={{ fontSize: '1.05rem' }}>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        );
      })}
    </aside>
  );
}
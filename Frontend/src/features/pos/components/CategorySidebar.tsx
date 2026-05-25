type CategorySidebarProps = {
  activeCategory: string;
  onChangeCategory: (category: string) => void;
  categoriesList: Array<{ categoryID: number; categoryName: string }>;
};

function getEmojiForCategory(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('burger') || n.includes('bánh mì')) return '🍔';
  if (n.includes('gà') || n.includes('chicken')) return '🍗';
  if (n.includes('khoai') || n.includes('fries') || n.includes('chiên')) return '🍟';
  if (n.includes('combo') || n.includes('set') || n.includes('khay')) return '🥡';
  if (n.includes('nước') || n.includes('uống') || n.includes('drink') || n.includes('ngọt')) return '🥤';
  if (n.includes('cafe') || n.includes('cà phê') || n.includes('coffee')) return '☕';
  if (n.includes('tráng') || n.includes('bánh') || n.includes('dessert') || n.includes('kem')) return '🍰';
  if (n.includes('sáng') || n.includes('breakfast') || n.includes('trứng')) return '🍳';
  if (n.includes('mì') || n.includes('noodle') || n.includes('pasta') || n.includes('ý')) return '🍜';
  if (n.includes('pizza')) return '🍕';
  if (n.includes('snack') || n.includes('ăn vặt')) return '🍿';
  return '🍽️';
}

export function CategorySidebar({
  activeCategory,
  onChangeCategory,
  categoriesList,
}: CategorySidebarProps) {
  const dynamicCategories = [
    { value: 'all', label: 'Tất cả', icon: '🧩' },
    ...categoriesList.map((cat) => ({
      value: cat.categoryName,
      label: cat.categoryName,
      icon: getEmojiForCategory(cat.categoryName),
    })),
  ];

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
      {dynamicCategories.map((category) => {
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
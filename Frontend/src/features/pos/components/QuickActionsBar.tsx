type QuickActionKey = 'note' | 'promotion' | 'customer';

const actions: Array<{ key: QuickActionKey; label: string; iconClass: string }> = [
  { key: 'note', label: 'Ghi chú', iconClass: 'ti-pencil-alt' },
  { key: 'promotion', label: 'Khuyến mại', iconClass: 'ti-gift' },
  { key: 'customer', label: 'Khách hàng', iconClass: 'ti-user' },
];

type QuickActionsBarProps = {
  activeAction: QuickActionKey;
  onChangeAction: (action: QuickActionKey) => void;
};

export function QuickActionsBar({ activeAction, onChangeAction }: QuickActionsBarProps) {
  return (
    <div
      style={{
        marginTop: 18,
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
      }}
    >
      {actions.map((action) => {
        const active = activeAction === action.key;
        return (
          <button
            key={action.key}
            type="button"
            onClick={() => onChangeAction(action.key)}
            style={{
              minHeight: 72,
              borderRadius: 18,
              border: active ? '1px solid #DA291C' : '1px solid #E5E7EB',
              background: active ? '#FFF5F2' : '#FFFFFF',
              color: active ? '#DA291C' : '#1C1C1C',
              fontWeight: 800,
              fontSize: '0.98rem',
              cursor: 'pointer',
              boxShadow: '0 8px 18px rgba(28, 28, 28, 0.05)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <i className={action.iconClass} style={{ fontSize: '1.1rem' }} />
            <span>{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type { QuickActionKey };

import type { OnlineOrder } from '../../../types';

type OnlineOrderCardProps = {
  order: OnlineOrder;
  isActive: boolean;
  onSelect: (orderId: string) => void;
};

export function OnlineOrderCard({
  order,
  isActive,
  onSelect,
}: OnlineOrderCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(order.id)}
      style={{
        width: '100%',
        border: isActive ? '1px solid #DA291C' : '1px solid #E5E7EB',
        background: isActive ? '#FFF5F2' : '#FFFFFF',
        borderRadius: 18,
        padding: 16,
        textAlign: 'left',
        cursor: 'pointer',
        boxShadow: '0 10px 22px rgba(28, 28, 28, 0.05)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          alignItems: 'flex-start',
          marginBottom: 10,
        }}
      >
        <div>
          <div
            style={{
              fontSize: '1rem',
              fontWeight: 900,
              color: '#1C1C1C',
              marginBottom: 4,
            }}
          >
            {order.code}
          </div>
          <div
            style={{
              color: '#6B7280',
              fontSize: '0.92rem',
            }}
          >
            {order.customerName} • {order.customerPhone}
          </div>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 10,
          marginBottom: 12,
        }}
      >
        <Info label="Loại đơn" value={order.type === 'delivery' ? 'Giao hàng' : 'Nhận tại quầy'} />
        <Info label="Kênh" value={order.channel} />
        <Info label="Thanh toán" value={formatPaymentMethod(order.paymentMethod)} />
        <Info label="Tổng tiền" value={`${new Intl.NumberFormat('vi-VN').format(order.total)}đ`} />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          alignItems: 'center',
          paddingTop: 12,
          borderTop: '1px solid #F1F5F9',
        }}
      >
        <div
          style={{
            color: '#6B7280',
            fontSize: '0.88rem',
          }}
        >
          {new Date(order.createdAt).toLocaleString('vi-VN')}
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
          Xem chi tiết
        </span>
      </div>
    </button>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: '#F8FAFC',
        border: '1px solid #EEF2F7',
        borderRadius: 12,
        padding: '10px 12px',
      }}
    >
      <div
        style={{
          fontSize: '0.78rem',
          color: '#6B7280',
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: '0.92rem',
          fontWeight: 800,
          color: '#1C1C1C',
        }}
      >
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: OnlineOrder['status'] }) {
  const map: Record<
    OnlineOrder['status'],
    { label: string; background: string; color: string; border: string }
  > = {
    new: {
      label: 'Mới',
      background: '#EFF6FF',
      color: '#1D4ED8',
      border: '1px solid #BFDBFE',
    },
    'waiting-confirmation': {
      label: 'Chưa xác nhận',
      background: '#FFF8E1',
      color: '#9A6700',
      border: '1px solid #FDE68A',
    },
    confirmed: {
      label: 'Đã xác nhận',
      background: '#ECFDF3',
      color: '#027A48',
      border: '1px solid #ABEFC6',
    },
    preparing: {
      label: 'Đang chuẩn bị',
      background: '#FEF3F2',
      color: '#B42318',
      border: '1px solid #FECDCA',
    },
    ready: {
      label: 'Sẵn sàng',
      background: '#F5F3FF',
      color: '#6D28D9',
      border: '1px solid #DDD6FE',
    },
    delivering: {
      label: 'Đang giao',
      background: '#EFF6FF',
      color: '#1D4ED8',
      border: '1px solid #BFDBFE',
    },
    'waiting-pickup': {
      label: 'Chờ khách lấy',
      background: '#F8FAFC',
      color: '#334155',
      border: '1px solid #CBD5E1',
    },
    completed: {
      label: 'Hoàn tất',
      background: '#ECFDF3',
      color: '#027A48',
      border: '1px solid #ABEFC6',
    },
    rejected: {
      label: 'Từ chối',
      background: '#FFF1F2',
      color: '#DA291C',
      border: '1px solid #FECACA',
    },
    cancelled: {
      label: 'Đã huỷ',
      background: '#F8FAFC',
      color: '#475467',
      border: '1px solid #D0D5DD',
    },
  };

  const item = map[status];

  return (
    <span
      style={{
        minHeight: 32,
        padding: '0 12px',
        borderRadius: 999,
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: 800,
        fontSize: '0.8rem',
        background: item.background,
        color: item.color,
        border: item.border,
        whiteSpace: 'nowrap',
      }}
    >
      {item.label}
    </span>
  );
}

function formatPaymentMethod(value: OnlineOrder['paymentMethod']) {
  switch (value) {
    case 'cash':
      return 'Tiền mặt';
    case 'card':
      return 'Thẻ';
    case 'ewallet':
      return 'Ví điện tử';
    case 'prepaid-online':
      return 'Trả trước online';
    default:
      return value;
  }
}
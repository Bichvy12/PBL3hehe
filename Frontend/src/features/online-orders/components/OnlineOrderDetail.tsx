import { useMemo, useState } from 'react';
import type { OnlineOrder } from '../../../types';

type OnlineOrderDetailProps = {
  order: OnlineOrder | null;
  onAcceptOrder: (orderId: string) => void;
  onAdvanceOrder: (orderId: string) => void;
  onRejectOrder: (orderId: string) => void;
};

export function OnlineOrderDetail({
  order,
  onAcceptOrder,
  onAdvanceOrder,
  onRejectOrder,
}: OnlineOrderDetailProps) {
  const [internalNote, setInternalNote] = useState('');

  const orderItems = useMemo(() => {
    if (!order) return [];

    if (order.items.length > 0) {
      return order.items.map((item, index) => ({
        id: `real-${index}`,
        name: item.name || `Món ${index + 1}`,
        quantity: item.quantity || 1,
        price: item.unitPrice || 0,
        note: item.note || '',
      }));
    }

    return [
      {
        id: 'fallback-1',
        name: 'Big Beef Burger',
        quantity: 1,
        price: 89000,
        note: 'Không hành',
      },
      {
        id: 'fallback-2',
        name: 'Khoai tây chiên L',
        quantity: 1,
        price: 45000,
        note: '',
      },
      {
        id: 'fallback-3',
        name: 'Coca Cola',
        quantity: 1,
        price: 25000,
        note: 'Ít đá',
      },
    ];
  }, [order]);

  if (!order) {
    return (
      <section
        style={{
          background: '#FFFFFF',
          borderRadius: 22,
          boxShadow: '0 14px 30px rgba(28, 28, 28, 0.08)',
          padding: 20,
          minHeight: 620,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: '3rem', marginBottom: 10 }}>📦</div>
          <div
            style={{
              fontSize: '1.2rem',
              fontWeight: 900,
              color: '#1C1C1C',
              marginBottom: 6,
            }}
          >
            Chưa có đơn được chọn
          </div>
          <div style={{ color: '#6B7280' }}>
            Hãy chọn một đơn bên trái để xem chi tiết xử lý.
          </div>
        </div>
      </section>
    );
  }

  const canReject =
    order.status === 'new' || order.status === 'waiting-confirmation';
  const primaryAction = getPrimaryAction(order);

  const subtotalText = `${new Intl.NumberFormat('vi-VN').format(order.subtotal)}đ`;
  const discountText = `${new Intl.NumberFormat('vi-VN').format(order.discount)}đ`;
  const shippingText = `${new Intl.NumberFormat('vi-VN').format(order.shippingFee)}đ`;
  const totalText = `${new Intl.NumberFormat('vi-VN').format(order.total)}đ`;

  return (
    <section
      style={{
        background: '#FFFFFF',
        borderRadius: 22,
        boxShadow: '0 14px 30px rgba(28, 28, 28, 0.08)',
        padding: 20,
        display: 'grid',
        gap: 16,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              minHeight: 28,
              padding: '0 12px',
              alignItems: 'center',
              borderRadius: 999,
              background: '#FFF1C7',
              color: '#9A6700',
              fontWeight: 800,
              fontSize: '0.78rem',
              marginBottom: 10,
            }}
          >
            ORDER DETAIL
          </div>

          <h2
            style={{
              margin: '0 0 6px',
              fontSize: '1.7rem',
              fontWeight: 900,
              color: '#1C1C1C',
            }}
          >
            {order.code}
          </h2>

          <div style={{ color: '#6B7280', lineHeight: 1.6 }}>
            {new Date(order.createdAt).toLocaleString('vi-VN')} •{' '}
            {order.type === 'delivery' ? 'Giao hàng' : 'Nhận tại cửa hàng'}
          </div>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 12,
        }}
      >
        <InfoCard label="Khách hàng" value={order.customerName} />
        <InfoCard label="Số điện thoại" value={order.customerPhone} />
        <InfoCard label="Địa chỉ" value={order.address || 'Không có địa chỉ'} />
        <InfoCard label="Kênh bán" value={order.channel} />
        <InfoCard
          label="Phương thức thanh toán"
          value={formatPaymentMethod(order.paymentMethod)}
        />
        <InfoCard
          label="Trạng thái thanh toán"
          value={formatPaymentStatus(order.paymentStatus)}
        />
      </div>

      <SectionTitle title="Danh sách món" />

      <div
        style={{
          border: '1px solid #E5E7EB',
          borderRadius: 18,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.6fr 0.5fr 0.9fr 1.2fr',
            gap: 12,
            padding: '12px 14px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E5E7EB',
            fontWeight: 800,
            color: '#475467',
            fontSize: '0.9rem',
          }}
        >
          <div>Tên món</div>
          <div>SL</div>
          <div>Đơn giá</div>
          <div>Ghi chú</div>
        </div>

        {orderItems.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '1.6fr 0.5fr 0.9fr 1.2fr',
              gap: 12,
              padding: '14px',
              borderBottom: '1px solid #F2F4F7',
              alignItems: 'start',
            }}
          >
            <div style={{ fontWeight: 800, color: '#1C1C1C' }}>{item.name}</div>
            <div style={{ color: '#475467' }}>{item.quantity}</div>
            <div style={{ color: '#DA291C', fontWeight: 800 }}>
              {new Intl.NumberFormat('vi-VN').format(item.price)}đ
            </div>
            <div style={{ color: '#6B7280' }}>{item.note || '—'}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 280px',
          gap: 16,
          alignItems: 'start',
        }}
      >
        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 18,
            padding: 16,
            background: '#FFFFFF',
          }}
        >
          <SectionTitle title="Timeline trạng thái" compact />

          <div style={{ display: 'grid', gap: 12 }}>
            {order.timeline.map((event) => (
              <div
                key={event.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '14px minmax(0, 1fr)',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      marginTop: 6,
                      borderRadius: 999,
                      background: '#DA291C',
                    }}
                  />
                </div>

                <div
                  style={{
                    paddingBottom: 12,
                    borderBottom: '1px dashed #E5E7EB',
                  }}
                >
                  <div
                    style={{
                      fontWeight: 800,
                      color: '#1C1C1C',
                      marginBottom: 4,
                    }}
                  >
                    {formatStatus(event.status)}
                  </div>
                  <div style={{ color: '#6B7280', fontSize: '0.9rem' }}>
                    {new Date(event.time).toLocaleString('vi-VN')} • {event.actor}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 18,
            padding: 16,
            background: '#FFFFFF',
          }}
        >
          <SectionTitle title="Tổng tiền" compact />

          <MoneyRow label="Tạm tính" value={subtotalText} />
          <MoneyRow label="Giảm giá" value={discountText} />
          <MoneyRow label="Phí giao hàng" value={shippingText} />

          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px solid #E5E7EB',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span
              style={{
                fontSize: '1rem',
                fontWeight: 900,
                color: '#1C1C1C',
              }}
            >
              Tổng cộng
            </span>
            <span
              style={{
                fontSize: '1.5rem',
                fontWeight: 900,
                color: '#DA291C',
              }}
            >
              {totalText}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          border: '1px solid #E5E7EB',
          borderRadius: 18,
          padding: 16,
          background: '#FFFFFF',
        }}
      >
        <SectionTitle title="Ghi chú nội bộ" compact />

        <textarea
          value={internalNote}
          onChange={(event) => setInternalNote(event.target.value)}
          placeholder="Nhập ghi chú cho bếp / thu ngân / giao hàng..."
          style={{
            width: '100%',
            minHeight: 110,
            resize: 'vertical',
            borderRadius: 14,
            border: '1px solid #E5E7EB',
            background: '#F9FAFB',
            padding: 14,
            outline: 'none',
            fontSize: '0.98rem',
          }}
        />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          disabled={!canReject}
          onClick={() => onRejectOrder(order.id)}
          style={{
            ...ghostButtonStyle,
            opacity: canReject ? 1 : 0.55,
            cursor: canReject ? 'pointer' : 'not-allowed',
          }}
        >
          Từ chối
        </button>

        <button
          type="button"
          disabled={!primaryAction}
          onClick={() => {
            if (!primaryAction) return;

            if (primaryAction.type === 'accept') {
              onAcceptOrder(order.id);
              return;
            }

            onAdvanceOrder(order.id);
          }}
          style={{
            ...primaryButtonStyle,
            opacity: primaryAction ? 1 : 0.55,
            cursor: primaryAction ? 'pointer' : 'not-allowed',
          }}
        >
          {primaryAction?.label ?? 'Không khả dụng'}
        </button>
      </div>
    </section>
  );
}


function getPrimaryAction(order: OnlineOrder):
  | { type: 'accept' | 'advance'; label: string }
  | null {
  if (order.status === 'new' || order.status === 'waiting-confirmation') {
    return { type: 'accept', label: 'Nhận đơn' };
  }

  if (order.status === 'confirmed') {
    return { type: 'advance', label: 'Bắt đầu chuẩn bị' };
  }

  if (order.status === 'preparing') {
    return {
      type: 'advance',
      label: order.type === 'delivery' ? 'Chuyển sang đang giao' : 'Hoàn tất đơn',
    };
  }

  if (order.status === 'delivering') {
    return { type: 'advance', label: 'Hoàn tất đơn' };
  }

  return null;
}

function SectionTitle({
  title,
  compact = false,
}: {
  title: string;
  compact?: boolean;
}) {
  return (
    <h3
      style={{
        margin: compact ? '0 0 12px' : '0',
        fontSize: compact ? '1.05rem' : '1.15rem',
        fontWeight: 900,
        color: '#1C1C1C',
      }}
    >
      {title}
    </h3>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        border: '1px solid #E5E7EB',
        borderRadius: 14,
        background: '#F9FAFB',
        padding: '12px 14px',
      }}
    >
      <div
        style={{
          fontSize: '0.8rem',
          color: '#6B7280',
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontWeight: 800,
          color: '#1C1C1C',
          lineHeight: 1.5,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function MoneyRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 8,
        color: '#475467',
      }}
    >
      <span>{label}</span>
      <strong style={{ color: '#1C1C1C' }}>{value}</strong>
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
        minHeight: 34,
        padding: '0 14px',
        borderRadius: 999,
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: 800,
        fontSize: '0.85rem',
        background: item.background,
        color: item.color,
        border: item.border,
      }}
    >
      {item.label}
    </span>
  );
}

function formatStatus(status: OnlineOrder['status']) {
  switch (status) {
    case 'new':
      return 'Mới tạo';
    case 'waiting-confirmation':
      return 'Chưa xác nhận';
    case 'confirmed':
      return 'Đã xác nhận';
    case 'preparing':
      return 'Đang chuẩn bị';
    case 'ready':
      return 'Sẵn sàng';
    case 'delivering':
      return 'Đang giao';
    case 'waiting-pickup':
      return 'Chờ khách lấy';
    case 'completed':
      return 'Hoàn tất';
    case 'rejected':
      return 'Từ chối';
    case 'cancelled':
      return 'Đã huỷ';
    default:
      return status;
  }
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

function formatPaymentStatus(value: OnlineOrder['paymentStatus']) {
  switch (value) {
    case 'paid':
      return 'Đã thanh toán';
    case 'unpaid':
      return 'Chưa thanh toán';
    case 'refund-needed':
      return 'Cần hoàn tiền';
    default:
      return value;
  }
}

const primaryButtonStyle: React.CSSProperties = {
  minWidth: 140,
  minHeight: 46,
  borderRadius: 12,
  border: 'none',
  background: '#DA291C',
  color: '#FFFFFF',
  fontWeight: 800,
  cursor: 'pointer',
};

const ghostButtonStyle: React.CSSProperties = {
  minWidth: 140,
  minHeight: 46,
  borderRadius: 12,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  color: '#1C1C1C',
  fontWeight: 800,
  cursor: 'pointer',
};
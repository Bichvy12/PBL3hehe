import type { OnlineOrder } from '../../../types';
import { OnlineOrderCard } from './OnlineOrderCard';

type OnlineOrdersListProps = {
  orders: OnlineOrder[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
};

export function OnlineOrdersList({
  orders,
  selectedOrderId,
  onSelectOrder,
}: OnlineOrdersListProps) {
  if (!orders.length) {
    return (
      <section
        style={{
          background: '#FFFFFF',
          borderRadius: 22,
          boxShadow: '0 14px 30px rgba(28, 28, 28, 0.08)',
          padding: 24,
          minHeight: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 10,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '3rem' }}>📦</div>
        <div
          style={{
            fontWeight: 900,
            fontSize: '1.2rem',
            color: '#1C1C1C',
          }}
        >
          Không có đơn online phù hợp
        </div>
        <div style={{ color: '#6B7280' }}>
          Hãy đổi bộ lọc hoặc từ khoá tìm kiếm để xem dữ liệu khác.
        </div>
      </section>
    );
  }

  return (
    <section
      style={{
        display: 'grid',
        gap: 14,
      }}
    >
      {orders.map((order) => (
        <OnlineOrderCard
          key={order.id}
          order={order}
          isActive={selectedOrderId === order.id}
          onSelect={onSelectOrder}
        />
      ))}
    </section>
  );
}
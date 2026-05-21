import { useMemo, useState } from 'react';
import { onlineOrdersMockData as initialOnlineOrders } from '../data/onlineOrdersMockData';
import type { OnlineOrder } from '../../../types';
import { OnlineOrderDetail } from '../components/OnlineOrderDetail';
import { OnlineOrdersFilters } from '../components/OnlineOrderFilters';
import { OnlineOrdersList } from '../components/OnlineOrdersList';
import { RejectOrderModal } from '../modals/RejectOrderModal';

type OnlineOrderStatusFilter =
  | 'all'
  | OnlineOrder['status'];

export function OnlineOrdersPage() {
  const [orders, setOrders] = useState(initialOnlineOrders);
  const [activeStatus, setActiveStatus] =
    useState<OnlineOrderStatusFilter>('all');
  const [searchValue, setSearchValue] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOnlineOrders[0]?.id ?? null,
  );
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();

    return orders.filter((order) => {
      const matchStatus =
        activeStatus === 'all' ? true : order.status === activeStatus;

      const matchKeyword =
        !keyword ||
        order.code.toLowerCase().includes(keyword) ||
        order.customerName.toLowerCase().includes(keyword) ||
        order.customerPhone.toLowerCase().includes(keyword);

      return matchStatus && matchKeyword;
    });
  }, [orders, activeStatus, searchValue]);

  const selectedOrder =
    filteredOrders.find((order) => order.id === selectedOrderId) ??
    orders.find((order) => order.id === selectedOrderId) ??
    filteredOrders[0] ??
    null;

  function acceptOrder(orderId: string) {
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== orderId) return order;
        if (
          order.status !== 'new' &&
          order.status !== 'waiting-confirmation'
        ) {
          return order;
        }

        return {
          ...order,
          status: 'confirmed',
          timeline: [
            ...order.timeline,
            {
              id: `timeline-${Date.now()}`,
              status: 'confirmed',
              time: new Date().toISOString(),
              actor: 'Nhân viên cửa hàng',
            },
          ],
        };
      }),
    );
  }


  function advanceOrderStatus(orderId: string) {
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== orderId) return order;

        let nextStatus: OnlineOrder['status'] | null = null;

        if (order.status === 'confirmed') {
          nextStatus = 'preparing';
        } else if (order.status === 'preparing') {
          nextStatus = order.type === 'delivery' ? 'delivering' : 'completed';
        } else if (order.status === 'delivering') {
          nextStatus = 'completed';
        }

        if (!nextStatus) {
          return order;
        }

        return {
          ...order,
          status: nextStatus,
          timeline: [
            ...order.timeline,
            {
              id: `timeline-${Date.now()}`,
              status: nextStatus,
              time: new Date().toISOString(),
              actor: 'Nhân viên cửa hàng',
            },
          ],
        };
      }),
    );
  }

  function confirmRejectOrder(payload: { reason: string; note: string }) {
    if (!rejectingOrderId) return;

    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== rejectingOrderId) return order;
        if (
          order.status !== 'new' &&
          order.status !== 'waiting-confirmation'
        ) {
          return order;
        }

        const nextPaymentStatus =
          order.paymentMethod === 'prepaid-online'
            ? 'refund-needed'
            : order.paymentStatus;

        return {
          ...order,
          status: 'rejected',
          paymentStatus: nextPaymentStatus,
          notes: payload.note
            ? `${payload.reason} - ${payload.note}`
            : payload.reason,
          timeline: [
            ...order.timeline,
            {
              id: `timeline-${Date.now()}`,
              status: 'rejected',
              time: new Date().toISOString(),
              actor: `Nhân viên cửa hàng • ${payload.reason}`,
            },
          ],
        };
      }),
    );

    setRejectingOrderId(null);
  }

  const rejectingOrder =
    orders.find((order) => order.id === rejectingOrderId) ?? null;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #F7F7F7 0%, #F3F3F3 100%)',
        padding: 20,
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 28,
          boxShadow: '0 20px 48px rgba(28, 28, 28, 0.08)',
          padding: 20,
        }}
      >
        <div
          style={{
            marginBottom: 18,
            paddingBottom: 14,
            borderBottom: '1px solid #ECECEC',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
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
                fontSize: '0.8rem',
                marginBottom: 10,
              }}
            >
              ONLINE ORDER MODULE
            </div>

            <h1
              style={{
                margin: '0 0 6px',
                fontSize: '2rem',
                fontWeight: 900,
                color: '#1C1C1C',
              }}
            >
              Đơn Online
            </h1>

            <p
              style={{
                margin: 0,
                color: '#6B7280',
              }}
            >
              Theo dõi và xử lý các đơn hàng online từ website, app và kênh giao hàng.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <StatChip label={`${orders.length} đơn`} />
            <StatChip
              label={`${
                orders.filter(
                  (item) =>
                    item.status === 'new' ||
                    item.status === 'waiting-confirmation',
                ).length
              } cần xử lý`}
              accent="red"
            />
          </div>
        </div>

        <OnlineOrdersFilters
          activeStatus={activeStatus}
          onChangeStatus={setActiveStatus}
          searchValue={searchValue}
          onChangeSearch={setSearchValue}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 460px',
            gap: 18,
            alignItems: 'start',
          }}
        >
          <OnlineOrdersList
            orders={filteredOrders}
            selectedOrderId={selectedOrder?.id ?? null}
            onSelectOrder={setSelectedOrderId}
          />

          <div
            style={{
              position: 'sticky',
              top: 20,
            }}
          >
            <OnlineOrderDetail
              order={selectedOrder}
              onAcceptOrder={acceptOrder}
              onAdvanceOrder={advanceOrderStatus}
              onRejectOrder={setRejectingOrderId}
            />
          </div>
        </div>
      </div>

      <RejectOrderModal
        isOpen={Boolean(rejectingOrder)}
        orderCode={rejectingOrder?.code}
        onClose={() => setRejectingOrderId(null)}
        onConfirm={confirmRejectOrder}
      />
    </div>
  );
}

function StatChip({
  label,
  accent = 'yellow',
}: {
  label: string;
  accent?: 'yellow' | 'red';
}) {
  const styles =
    accent === 'red'
      ? {
          background: '#FFF1F2',
          color: '#DA291C',
          border: '1px solid #FECACA',
        }
      : {
          background: '#FFF8E1',
          color: '#9A6700',
          border: '1px solid #FDE68A',
        };

  return (
    <span
      style={{
        minHeight: 36,
        padding: '0 14px',
        borderRadius: 999,
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: 800,
        fontSize: '0.9rem',
        ...styles,
      }}
    >
      {label}
    </span>
  );
}
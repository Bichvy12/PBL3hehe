import { useEffect, useMemo, useState } from 'react';
import { usePosApi } from '../../../lib/usePosApi';
import type { ProductCategory } from '../../../types';
import { CategorySidebar } from '../components/CategorySidebar';
import { OrderPanel } from '../components/OrderPanel';
import { PosUtilityPanel } from '../components/PosUtilityPanel';
import { ProductGrid } from '../components/ProductGrid';
import { QuickActionsBar, type QuickActionKey } from '../components/QuickActionsBar';
import { CheckoutPaymentModal } from '../modals/CheckoutPaymentModal';
import { OpenShiftModal } from '../modals/OpenShiftModal';

type PosCategory = 'all' | ProductCategory;

const formatCurrency = (v: number) => {
  return `${new Intl.NumberFormat('vi-VN').format(Math.max(0, Math.round(v)))}đ`;
};

export function PosPage() {
  const {
    loading,
    error,
    isShiftOpen,
    currentShift,
    orders,
    products,
    categories,
    addProductToOrder,
    increaseItemQuantity,
    decreaseItemQuantity,
    removeItemFromOrder,
    clearPromotion,
    revertRedeemedPoints,
    completeOrderPayment,
    openShift,
    refreshOrder,
  } = usePosApi();

  const [activeCategory, setActiveCategory] = useState<PosCategory>('all');
  const [activeQuickAction, setActiveQuickAction] = useState<QuickActionKey>('note');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearchKeyword, setAppliedSearchKeyword] = useState('');
  const [isTabletLayout, setIsTabletLayout] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [receiptSnapshot, setReceiptSnapshot] = useState<any | null>(null);
  const [paymentToast, setPaymentToast] = useState<string | null>(null);

  useEffect(() => {
    const checkLayout = () => setIsTabletLayout(window.innerWidth <= 1180);
    checkLayout();
    window.addEventListener('resize', checkLayout);
    return () => window.removeEventListener('resize', checkLayout);
  }, []);

  useEffect(() => {
    if (!paymentToast) return undefined;
    const timer = window.setTimeout(() => setPaymentToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [paymentToast]);

  const activeOrder = orders[0];

  const filteredProducts = useMemo(() => {
    const keyword = appliedSearchKeyword.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchKeyword =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        product.description?.toLowerCase().includes(keyword);
      return matchCategory && matchKeyword;
    });
  }, [products, activeCategory, appliedSearchKeyword]);

  const handleProductSearchChange = (value: string) => {
    setSearchInput(value);
    if (value.trim() === '') setAppliedSearchKeyword('');
  };

  const handleSubmitProductSearch = () => {
    setAppliedSearchKeyword(searchInput.trim());
  };

  const handleCompletePayment = async (payload: {
    paymentMethod: string;
    receivedAmount: number;
    printReceipt?: boolean;
  }) => {
    const completedOrder = await completeOrderPayment(payload);
    if (!completedOrder) return;

    const paymentLabelMap: Record<string, string> = {
      cash: 'tiền mặt',
      card: 'thẻ',
      ewallet: 'ví điện tử',
      atm: 'ATM',
      visa: 'VISA',
      master: 'MASTER',
      momo: 'MoMo',
      viettelpay: 'ViettelPay',
      zalopay: 'ZaloPay',
    };

    setPaymentToast(
      `${completedOrder.code} đã thanh toán thành công bằng ${paymentLabelMap[payload.paymentMethod] ?? payload.paymentMethod}.`,
    );
    setIsPaymentModalOpen(false);

    if (payload.printReceipt) {
      setReceiptSnapshot({ order: completedOrder, payment: payload });
    }
  };

  // ── Loading / Error states ──────────────────────────────────

  if (loading) {
    return (
      <div style={centerStyle}>
        <div style={{ fontSize: '2rem' }}>⏳</div>
        <div style={{ fontWeight: 800, marginTop: 12 }}>Đang kết nối hệ thống...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={centerStyle}>
        <div style={{ fontSize: '2rem' }}>❌</div>
        <div style={{ fontWeight: 800, color: '#DA291C', marginTop: 12 }}>{error}</div>
        <button
          type="button"
          style={{ marginTop: 16, padding: '10px 24px', borderRadius: 12, border: 'none', background: '#DA291C', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
          onClick={() => window.location.reload()}
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #F7F7F7 0%, #F3F3F3 100%)',
        padding: isTabletLayout ? 14 : 20,
      }}
    >
      {/* Modal mở ca — truyền openShift từ usePosApi */}
      <OpenShiftModal isOpen={!isShiftOpen} onOpen={openShift} />

      {paymentToast ? (
        <div style={toastStyle}>
          <div style={toastTitleStyle}>Thu tiền thành công</div>
          <div>{paymentToast}</div>
        </div>
      ) : null}

      <CheckoutPaymentModal
        isOpen={isPaymentModalOpen}
        order={activeOrder as any}
        onClose={() => setIsPaymentModalOpen(false)}
        onComplete={handleCompletePayment}
      />

      {receiptSnapshot ? (
        <ReceiptModal
          snapshot={receiptSnapshot}
          onClose={() => setReceiptSnapshot(null)}
        />
      ) : null}

      <div
        style={{
          minHeight: isTabletLayout ? 'auto' : 'calc(100vh - 40px)',
          background: '#FFFFFF',
          borderRadius: 28,
          boxShadow: '0 20px 48px rgba(28, 28, 28, 0.08)',
          padding: isTabletLayout ? 14 : 18,
        }}
      >
        {/* Header của trang POS */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 20,
            borderBottom: '1px solid #F3F4F6',
            paddingBottom: 18,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: 8,
                background: '#FFF1C7',
                color: '#9A6700',
                fontWeight: 800,
                fontSize: '0.75rem',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: 8,
              }}
            >
              STORE SYSTEM
            </span>
            <h1
              style={{
                margin: 0,
                fontSize: '1.9rem',
                fontWeight: 900,
                color: '#111827',
                lineHeight: 1.2,
              }}
            >
              VNL FastFood POS
            </h1>
            <p style={{ margin: '4px 0 0', color: '#6B7280', fontSize: '0.95rem' }}>
              {currentShift ? `${currentShift.shiftName} • Tiền đầu ca: ${formatCurrency(currentShift.openingCash)}` : 'Chưa có ca làm việc'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 999,
                background: isShiftOpen ? '#FFF1C7' : '#FEE2E2',
                color: isShiftOpen ? '#9A6700' : '#DC2626',
                fontWeight: 800,
                fontSize: '0.88rem',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: isShiftOpen ? '#D97706' : '#DC2626',
                }}
              />
              {isShiftOpen ? 'Shift Open' : 'Shift Closed'}
            </span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 999,
                background: '#FEE2E2',
                color: '#DC2626',
                fontWeight: 800,
                fontSize: '0.88rem',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#DC2626',
                }}
              />
              {orders.length} order đang mở
            </span>

            <button
              type="button"
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                border: 'none',
                background: '#F3F4F6',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                cursor: 'pointer',
              }}
              title="Thông báo"
            >
              🔔
            </button>

            <button
              type="button"
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                border: 'none',
                background: '#F3F4F6',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                cursor: 'pointer',
              }}
              title="Tài khoản"
            >
              👤
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isTabletLayout
              ? '1fr'
              : '320px 170px minmax(0, 1fr)',
            gap: 18,
            alignItems: 'start',
          }}
        >
          {/* Panel đơn hàng */}
          <div style={{ position: isTabletLayout ? 'static' : 'sticky', top: 20 }}>
            <OrderPanel
              order={activeOrder as any}
              onUpdateGuests={() => {}}
              onIncreaseItem={increaseItemQuantity}
              onDecreaseItem={decreaseItemQuantity}
              onRemoveItem={removeItemFromOrder}
              onCheckout={() => setIsPaymentModalOpen(true)}
              onClearPromotion={clearPromotion}
              onRevertPoints={revertRedeemedPoints}
            />
          </div>

          {/* Sidebar danh mục */}
          <div style={{ position: isTabletLayout ? 'static' : 'sticky', top: 20 }}>
            <CategorySidebar
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              categoriesList={categories}
            />
          </div>

          {/* Grid sản phẩm + utility panel */}
          <div style={{ minWidth: 0 }}>
            <ProductGrid
              products={filteredProducts}
              activeCategory={activeCategory}
              searchValue={searchInput}
              onSearchChange={handleProductSearchChange}
              onSearchSubmit={handleSubmitProductSearch}
              onAddProduct={addProductToOrder}
            />

            <QuickActionsBar
              activeAction={activeQuickAction}
              onChangeAction={setActiveQuickAction}
            />

            <PosUtilityPanel
              activeAction={activeQuickAction}
              order={activeOrder as any}
              onOrderUpdated={refreshOrder}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Receipt Modal (tách ra cho gọn) ──────────────────────────

function ReceiptModal({ snapshot, onClose }: { snapshot: any; onClose: () => void }) {
  const fmt = new Intl.NumberFormat('vi-VN');
  const f = (v: number) => `${fmt.format(Math.max(0, Math.round(v)))}đ`;

  return (
    <div style={receiptOverlayStyle}>
      <div style={receiptModalStyle}>
        <div style={{ padding: 22, borderBottom: '1px solid #ECECEC', display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{ color: '#DA291C', fontWeight: 900, fontSize: '1.35rem' }}>VNL FastFood</div>
            <h2 style={{ margin: '6px 0 4px', fontSize: '1.8rem', fontWeight: 900 }}>Hóa đơn thanh toán</h2>
            <p style={{ margin: 0, color: '#6B7280' }}>
              {snapshot.order.code} • {new Date(snapshot.order.paidAt ?? Date.now()).toLocaleString('vi-VN')}
            </p>
          </div>
          <button type="button" onClick={onClose} style={{ width: 38, height: 38, borderRadius: 999, border: '1px solid #E5E7EB', background: '#FFFFFF', cursor: 'pointer', fontSize: '1.4rem' }}>×</button>
        </div>

        <div style={{ padding: 22, display: 'grid', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {[
              ['Khách hàng', snapshot.order.customerName || 'Khách lẻ'],
              ['SĐT', snapshot.order.customerPhone || '—'],
              ['Thanh toán', snapshot.order.paymentMethod || 'cash'],
              ['Thu ngân', 'VNL Staff'],
            ].map(([label, value]) => (
              <div key={label}>
                <span style={{ display: 'block', color: '#6B7280', fontSize: '0.82rem', marginBottom: 4 }}>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>

          <div style={{ border: '1px solid #ECECEC', borderRadius: 16, overflow: 'hidden' }}>
            {snapshot.order.items.map((item: any) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: 14, borderBottom: '1px solid #F1F1F1' }}>
                <div>
                  <strong>{item.name}</strong>
                  <span style={{ display: 'block', color: '#6B7280', fontSize: '0.88rem' }}>SL {item.quantity} × {f(item.unitPrice)}</span>
                </div>
                <strong>{f(item.quantity * item.unitPrice)}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gap: 8, paddingTop: 8, borderTop: '1px dashed #D1D5DB' }}>
            {[
              { label: 'Tạm tính', value: snapshot.order.subtotal },
              { label: 'Khuyến mại', value: snapshot.order.promotionDiscount, negative: true },
              { label: 'Đổi điểm', value: snapshot.order.loyaltyDiscount, negative: true },
              { label: 'Tổng thanh toán', value: snapshot.order.total, strong: true },
              { label: 'Khách đưa', value: snapshot.order.receivedAmount },
              { label: 'Tiền thừa', value: snapshot.order.changeAmount },
            ].map(({ label, value, negative, strong }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: strong ? '#DA291C' : '#374151', fontWeight: strong ? 900 : 400, fontSize: strong ? '1.2rem' : '1rem' }}>
                <span>{label}</span>
                <strong>{negative && value > 0 ? '-' : ''}{f(value ?? 0)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: 18, borderTop: '1px solid #ECECEC', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button type="button" onClick={() => window.print()} style={{ minHeight: 44, padding: '0 18px', borderRadius: 12, border: 'none', background: '#DA291C', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>In hóa đơn</button>
          <button type="button" onClick={onClose} style={{ minHeight: 44, padding: '0 18px', borderRadius: 12, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>Đóng</button>
        </div>
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────

const centerStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  color: '#374151',
};

const toastStyle: React.CSSProperties = {
  position: 'fixed', top: 24, right: 24, zIndex: 140,
  minWidth: 320, maxWidth: 420, borderRadius: 18,
  background: '#FFFFFF', border: '1px solid #BBF7D0',
  boxShadow: '0 18px 36px rgba(15, 23, 42, 0.16)',
  padding: '16px 18px', color: '#166534',
};

const toastTitleStyle: React.CSSProperties = { fontWeight: 900, marginBottom: 4 };

const receiptOverlayStyle: React.CSSProperties = {
  position: 'fixed', inset: 0, zIndex: 3000,
  background: 'rgba(15, 23, 42, 0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
};

const receiptModalStyle: React.CSSProperties = {
  width: 'min(560px, 100%)', maxHeight: '92vh', overflow: 'auto',
  borderRadius: 24, background: '#FFFFFF',
  boxShadow: '0 28px 90px rgba(15, 23, 42, 0.28)',
};
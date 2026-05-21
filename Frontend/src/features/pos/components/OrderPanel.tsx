import React from 'react';
import type { StoreOrder } from '../../../types';

type OrderPanelProps = {
  order: StoreOrder | undefined;
  onUpdateGuests: (orderId: string, guests: number) => void;
  onIncreaseItem: (orderId: string, itemId: string) => void;
  onDecreaseItem: (orderId: string, itemId: string) => void;
  onRemoveItem: (orderId: string, itemId: string) => void;
  onCheckout: () => void;
  onClearPromotion: (orderId: string) => void;
  onRevertPoints: (orderId: string) => void;
};

const formatter = new Intl.NumberFormat('vi-VN');
const formatCurrency = (value: number) => `${formatter.format(Math.max(0, Math.round(value)))}đ`;

export function OrderPanel({ order, onUpdateGuests, onIncreaseItem, onDecreaseItem, onRemoveItem, onCheckout, onClearPromotion, onRevertPoints }: OrderPanelProps) {
  const subtotal = order?.subtotal ?? 0;
  const discount = order?.discount ?? 0;
  const shippingFee = order?.shippingFee ?? 0;
  const total = order?.total ?? 0;
  const itemCount = order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const checkoutDisabled = !order || order.items.length === 0;

  return (
    <aside style={{ width: '100%', background: '#FFFFFF', borderRadius: 22, boxShadow: '0 14px 30px rgba(28, 28, 28, 0.08)', padding: 18, display: 'flex', flexDirection: 'column', minHeight: 760 }}>
      <div style={{ marginBottom: 18 }}>
        <div style={headingMetaStyle}>VNL FastFood • 1 đơn đang xử lý</div>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.9rem', fontWeight: 900, color: '#1C1C1C' }}>Thu ngân tại quầy</h2>
        <div style={{ color: '#4B5563', fontSize: '1rem', marginBottom: 14 }}>{itemCount} sản phẩm trong đơn hiện tại</div>
        <div style={orderCodeStyle}>{order?.code ?? '#POS-0000'}</div>
        <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
          {order?.customerName ? (
            <div style={infoCardStyle}>
              <strong style={{ color: '#111827' }}>{order.customerName}</strong>
              <span>{order.customerPhone}</span>
              <span>Điểm hiện tại: {order.customerPointsSnapshot ?? 0}</span>
            </div>
          ) : null}
          {order?.note ? <div style={infoCardStyle}><strong>Ghi chú</strong><span>{order.note}</span></div> : null}
        </div>
      </div>

      <div style={{ flex: 1, borderRadius: 18, background: '#F9FAFB', border: '1px solid #E5E7EB', padding: 14, overflowY: 'auto' }}>
        {!order?.items.length ? (
          <div style={emptyStateStyle}><div style={{ fontSize: '3rem' }}>🍽️</div><div style={{ fontWeight: 800, color: '#1C1C1C' }}>Chưa có món nào trong đơn</div><div>Chỉ xử lý 1 đơn tại 1 thời điểm. Hãy chọn món để tiếp tục.</div></div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {order.items.map((item) => (
              <div key={item.id} style={{ padding: 12, borderRadius: 14, background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr auto', gap: 12, alignItems: 'center' }}>
                  <img src={item.image} alt={item.name} style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 10 }} />
                  <div>
                    <div style={{ fontWeight: 800, color: '#1C1C1C' }}>{item.name}</div>
                    <div style={{ color: '#6B7280', fontSize: '0.92rem' }}>{formatCurrency(item.unitPrice)}</div>
                  </div>
                  <button type="button" onClick={() => order && onRemoveItem(order.id, item.id)} style={removeItemButtonStyle}>×</button>
                </div>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <button type="button" onClick={() => order && onDecreaseItem(order.id, item.id)} style={qtyButtonStyle}>−</button>
                    <div style={qtyValueStyle}>{item.quantity}</div>
                    <button type="button" onClick={() => order && onIncreaseItem(order.id, item.id)} style={qtyButtonStyle}>+</button>
                  </div>
                  <div style={lineTotalStyle}>{formatCurrency(item.unitPrice * item.quantity)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: 18, borderTop: '1px solid #E5E7EB', paddingTop: 18 }}>
        <Row label="Tạm tính" value={subtotal} />
        {order?.promotionDiscount ? <DiscountRow label={order.promotionTitle ?? 'Voucher'} value={order.promotionDiscount} onRemove={() => order && onClearPromotion(order.id)} /> : null}
        {order?.loyaltyDiscount ? <DiscountRow label={`Đổi điểm (${order.redeemedPoints} điểm)`} value={order.loyaltyDiscount} onRemove={() => order && onRevertPoints(order.id)} /> : null}
        <Row label="Khuyến mại" value={discount} negative />
        <Row label="Phí giao hàng" value={shippingFee} />
        <div style={totalWrapStyle}><span>Tổng tiền</span><span style={{ color: '#DA291C', fontSize: '2.05rem' }}>{formatCurrency(total)}</span></div>
        <button type="button" onClick={onCheckout} disabled={checkoutDisabled} style={{ ...checkoutButtonStyle, opacity: checkoutDisabled ? 0.55 : 1, cursor: checkoutDisabled ? 'not-allowed' : 'pointer' }}>THU TIỀN</button>
        <div style={checkoutHintStyle}>{checkoutDisabled ? 'Thêm ít nhất 1 món để mở giao diện thanh toán.' : 'Hoàn tất đơn hiện tại rồi hệ thống mới tạo đơn mới.'}</div>
      </div>
    </aside>
  );
}

function Row({ label, value, negative }: { label: string; value: number; negative?: boolean }) {
  return <div style={rowStyle}><span>{label}</span><strong style={{ color: negative && value > 0 ? '#DC2626' : '#111827' }}>{negative ? `- ${formatCurrency(value)}` : formatCurrency(value)}</strong></div>;
}

function DiscountRow({ label, value, onRemove }: { label: string; value: number; onRemove: () => void }) {
  return (
    <div style={{ ...rowStyle, gap: 8 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <button type="button" onClick={onRemove} style={{ width: 20, height: 20, borderRadius: 999, border: '1px solid #FCA5A5', background: '#FFF5F5', color: '#DC2626', cursor: 'pointer', padding: 0, fontWeight: 900 }}>×</button>
        {label}
      </span>
      <strong style={{ color: '#DC2626' }}>- {formatCurrency(value)}</strong>
    </div>
  );
}

const headingMetaStyle: React.CSSProperties = { display: 'inline-flex', minHeight: 30, padding: '0 12px', alignItems: 'center', borderRadius: 999, background: '#FFF1C7', color: '#9A6700', fontWeight: 800, fontSize: '0.82rem', marginBottom: 10 };
const orderCodeStyle: React.CSSProperties = { display: 'inline-flex', minHeight: 36, padding: '0 14px', borderRadius: 999, alignItems: 'center', background: '#FFF1C7', color: '#DA291C', fontWeight: 900, fontSize: '1.08rem' };
const infoCardStyle: React.CSSProperties = { display: 'grid', gap: 2, padding: 10, borderRadius: 12, background: '#F9FAFB', border: '1px solid #E5E7EB', color: '#6B7280', fontSize: '0.92rem' };
const emptyStateStyle: React.CSSProperties = { height: '100%', minHeight: 240, display: 'grid', placeItems: 'center', textAlign: 'center', color: '#6B7280', gap: 8, padding: 24 };
const removeItemButtonStyle: React.CSSProperties = { width: 30, height: 30, borderRadius: 10, border: '1px solid #FECACA', background: '#FFF5F5', color: '#DC2626', fontWeight: 900, cursor: 'pointer' };
const qtyButtonStyle: React.CSSProperties = { width: 30, height: 30, borderRadius: 10, border: '1px solid #D1D5DB', background: '#FFFFFF', fontWeight: 900, cursor: 'pointer' };
const qtyValueStyle: React.CSSProperties = { minWidth: 26, textAlign: 'center', fontWeight: 800, color: '#111827' };
const lineTotalStyle: React.CSSProperties = { fontWeight: 900, fontSize: '1.05rem', color: '#DA291C' };
const rowStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 8, color: '#374151' };
const totalWrapStyle: React.CSSProperties = { marginTop: 16, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, fontWeight: 900, color: '#111827' };
const checkoutButtonStyle: React.CSSProperties = { width: '100%', minHeight: 50, marginTop: 18, borderRadius: 14, border: 'none', background: '#16A34A', color: '#FFFFFF', fontWeight: 900, fontSize: '1.2rem' };
const checkoutHintStyle: React.CSSProperties = { marginTop: 10, color: '#6B7280', fontSize: '0.9rem', lineHeight: 1.5, textAlign: 'center' };

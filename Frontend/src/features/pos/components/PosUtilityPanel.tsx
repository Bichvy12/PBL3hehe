import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { customerApi, orderApi, promotionApi } from '../../../lib/posApi';
// ✅ fix: import ApiCustomer, ApiPromotion trực tiếp từ posApi
import type { ApiCustomer, ApiPromotion } from '../../../lib/posApi';
import type { PosOrder } from '../../../lib/usePosApi';
import type { QuickActionKey } from './QuickActionsBar';

type PosUtilityPanelProps = {
  activeAction: QuickActionKey;
  order: PosOrder | undefined;
  onOrderUpdated?: () => void;
};

function formatCurrency(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(Math.max(0, Math.round(value)))}đ`;
}

export function PosUtilityPanel({ activeAction, order, onOrderUpdated }: PosUtilityPanelProps) {
  const [note, setNote] = useState(order?.note ?? '');
  const [phone, setPhone] = useState(order?.customerPhone ?? '');
  const [searchResult, setSearchResult] = useState<ApiCustomer | null>(null);
  const [searchMessage, setSearchMessage] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [panelMessage, setPanelMessage] = useState('');
  const [promotions, setPromotions] = useState<ApiPromotion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (activeAction === 'promotion') {
      promotionApi.getActive().then(setPromotions).catch(console.error);
    }
  }, [activeAction]);

  useEffect(() => {
    setNote(order?.note ?? '');
    setPhone(order?.customerPhone ?? '');
    setSearchResult(null);
    setSearchMessage('');
    setPanelMessage('');
  }, [order?.id, order?.note, order?.customerPhone]);

  const headerText = useMemo(() => {
    switch (activeAction) {
      case 'note': return { title: 'Ghi chú đơn hàng', subtitle: 'Lưu ghi chú nhanh cho order hiện tại.' };
      case 'promotion': return { title: 'Khuyến mại', subtitle: 'Áp dụng voucher hợp lệ cho đơn đang chọn.' };
      case 'customer': return { title: 'Khách hàng', subtitle: 'Tìm theo SĐT, lưu khách hàng và đổi điểm tích luỹ.' };
      default: return { title: 'Tiện ích nhanh', subtitle: '' };
    }
  }, [activeAction]);

  const currentCustomerPoints = order?.customerPointsSnapshot ?? searchResult?.loyaltyPoints ?? 0;
  const canRedeem = currentCustomerPoints >= 100 && !(order?.redeemedPoints && order.redeemedPoints > 0);

  // ── Ghi chú ────────────────────────────────────────────────

  const handleSaveNote = async () => {
    if (!order) return;
    await orderApi.saveNote(Number(order.id), note);
    setPanelMessage('Đã lưu ghi chú.');
    setTimeout(() => setPanelMessage(''), 2000);
  };

  // ── Khách hàng ─────────────────────────────────────────────

  const handleFindCustomer = async () => {
    const normalizedPhone = phone.trim();
    if (!normalizedPhone) {
      setSearchMessage('Hãy nhập số điện thoại khách hàng trước.');
      return;
    }
    const cleanPhone = normalizedPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setSearchMessage('Số điện thoại phải chứa đúng 10 chữ số.');
      return;
    }
    setIsLoading(true);
    const customer = await customerApi.findByPhone(normalizedPhone);
    setIsLoading(false);

    if (!customer) {
      setSearchResult(null);
      setSearchMessage('Không tìm thấy thông tin khách hàng.');
      setRegisterPhone(normalizedPhone);
      return;
    }

    setSearchResult(customer);
    setSearchMessage('Đã tìm thấy khách hàng.');

    if (order) {
      await customerApi.attachToOrder(Number(order.id), normalizedPhone);
      setSearchMessage('Đã tìm thấy và gắn khách hàng vào đơn.');
      onOrderUpdated?.();
    }
  };

  const handleRegisterCustomer = async () => {
    if (!registerName.trim() || !registerPhone.trim()) {
      setSearchMessage('Vui lòng nhập đủ tên và số điện thoại.');
      return;
    }
    const cleanPhone = registerPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setSearchMessage('Số điện thoại phải chứa đúng 10 chữ số.');
      return;
    }
    setIsLoading(true);
    const result = await customerApi.register(registerPhone.trim(), registerName.trim());
    setIsLoading(false);

    if (!result.success) {
      setSearchMessage(result.message);
      return;
    }

    const customer = result.data!;
    setSearchResult(customer);
    setPhone(customer.phone);
    setSearchMessage('Đăng ký khách hàng thành công.');
    setRegisterName('');

    if (order) {
      await customerApi.attachToOrder(Number(order.id), customer.phone);
      onOrderUpdated?.();
    }
  };

  const handleClearCustomer = async () => {
    if (!order) return;
    await customerApi.detachFromOrder(Number(order.id));
    setSearchResult(null);
    setPhone('');
    setSearchMessage('');
    onOrderUpdated?.();
  };

  const handleRedeemPoints = async () => {
    if (!order || !currentCustomerPoints) return;
    if (!window.confirm('Xác nhận đổi điểm tích luỹ cho đơn này?')) return;
    const points = Math.floor(currentCustomerPoints / 100) * 100;
    const result = await orderApi.redeemPoints(Number(order.id), points);
    setPanelMessage(result.message);
    onOrderUpdated?.();
  };

  const handleRevertPoints = async () => {
    if (!order) return;
    const result = await orderApi.revertPoints(Number(order.id));
    setPanelMessage(result.message);
    onOrderUpdated?.();
  };

  // ── Khuyến mãi ─────────────────────────────────────────────

  const handleApplyPromotion = async (promotionID: number) => {
    if (!order) return;
    const result = await orderApi.applyPromotion(Number(order.id), promotionID);
    setPanelMessage(result.message);
    onOrderUpdated?.();
  };

  const handleClearPromotion = async () => {
    if (!order) return;
    const result = await orderApi.clearPromotion(Number(order.id));
    setPanelMessage(result.message);
    onOrderUpdated?.();
  };

  const isPromotionEligible = (promo: ApiPromotion) => {
    if (!order) return false;
    if (promo.minSubtotal && order.subtotal < promo.minSubtotal) return false;
    return true;
  };

  return (
    <section style={{ marginTop: 18, background: '#FFFFFF', borderRadius: 22, boxShadow: '0 12px 28px rgba(28, 28, 28, 0.08)', padding: 18 }}>
      <div style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 900, color: '#1C1C1C' }}>{headerText.title}</h3>
        <p style={{ margin: 0, color: '#6B7280', lineHeight: 1.6 }}>{headerText.subtitle}</p>
      </div>

      {/* ── Ghi chú ── */}
      {activeAction === 'note' && (
        <div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={order ? `Nhập ghi chú cho ${order.code}...` : 'Nhập ghi chú cho order hiện tại...'}
            style={{ width: '100%', minHeight: 140, borderRadius: 16, border: '1px solid #E5E7EB', background: '#F9FAFB', padding: 16, resize: 'vertical', fontSize: '1rem', outline: 'none' }}
          />
          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" style={secondaryButtonStyle} onClick={() => { setNote(''); if (order) orderApi.saveNote(Number(order.id), ''); }}>Xóa ghi chú</button>
            <button type="button" style={primaryButtonStyle} onClick={handleSaveNote}>Lưu ghi chú</button>
          </div>
          {panelMessage ? <div style={{ ...hintStyle, marginTop: 8, color: '#166534' }}>{panelMessage}</div> : null}
        </div>
      )}

      {/* ── Khuyến mãi ── */}
      {activeAction === 'promotion' && (
        <div style={{ display: 'grid', gap: 12 }}>
          {promotions.length === 0 && (
            <div style={hintStyle}>Không có khuyến mãi nào đang hoạt động.</div>
          )}
          {promotions.map((promo) => {
            const eligible = isPromotionEligible(promo);
            const active = order?.promotionId === String(promo.promotionID);
            return (
              <div key={promo.promotionID} style={{ border: '1px solid #E5E7EB', borderRadius: 16, padding: 14, background: active ? '#FFF7F2' : '#FFFDF7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#1C1C1C', marginBottom: 4 }}>{promo.title}</div>
                  <div style={{ color: '#6B7280', fontSize: '0.94rem' }}>{promo.description}</div>
                  <div style={{ color: '#DA291C', fontSize: '0.88rem', marginTop: 4 }}>
                    {promo.discountType === 'percent' ? `Giảm ${promo.discountValue}%` : `Giảm ${formatCurrency(promo.discountValue)}`}
                    {promo.minSubtotal > 0 ? ` — Đơn tối thiểu ${formatCurrency(promo.minSubtotal)}` : ''}
                  </div>
                  {!eligible ? <div style={{ color: '#9CA3AF', fontSize: '0.85rem', marginTop: 4 }}>Đơn hiện tại chưa đủ điều kiện.</div> : null}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {active ? <button type="button" style={secondaryButtonStyle} onClick={handleClearPromotion}>Bỏ áp dụng</button> : null}
                  <button type="button" disabled={!eligible} style={{ ...primaryButtonStyle, opacity: eligible ? 1 : 0.45, cursor: eligible ? 'pointer' : 'not-allowed' }}
                    onClick={() => handleApplyPromotion(promo.promotionID)}>
                    Áp dụng
                  </button>
                </div>
              </div>
            );
          })}
          {panelMessage ? <div style={hintStyle}>{panelMessage}</div> : null}
        </div>
      )}

      {/* ── Khách hàng ── */}
      {activeAction === 'customer' && (
        <div style={{ display: 'grid', gap: 16, maxWidth: 620 }}>
          <div>
            <label style={labelStyle}>Tìm khách hàng theo số điện thoại</label>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <input value={phone} onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleFindCustomer()}
                placeholder="Nhập số điện thoại khách hàng"
                style={{ ...inputStyle, flex: '1 1 320px' }} />
              <button type="button" style={primaryButtonStyle} onClick={handleFindCustomer} disabled={isLoading}>
                {isLoading ? '...' : 'Tìm'}
              </button>
            </div>
            {searchMessage ? <div style={{ ...hintStyle, marginTop: 8 }}>{searchMessage}</div> : null}
          </div>

          {order?.customerName ? (
            <div style={customerCardStyle}>
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.06rem', color: '#111827', marginBottom: 4 }}>{order.customerName}</div>
                <div style={hintStyle}>SĐT: {order.customerPhone}</div>
                <div style={{ ...hintStyle, marginTop: 6 }}>Điểm tích luỹ: <strong style={{ color: '#111827' }}>{currentCustomerPoints} điểm</strong></div>
                {order.loyaltyDiscount ? <div style={{ ...hintStyle, marginTop: 6, color: '#166534' }}>Đã đổi {order.redeemedPoints} điểm = giảm {formatCurrency(order.loyaltyDiscount)}</div> : null}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" style={secondaryButtonStyle} onClick={handleClearCustomer}>Bỏ chọn</button>
                {order.loyaltyDiscount
                  ? <button type="button" style={secondaryButtonStyle} onClick={handleRevertPoints}>Hoàn tác đổi điểm</button>
                  : <button type="button" disabled={!canRedeem} style={{ ...primaryButtonStyle, opacity: canRedeem ? 1 : 0.45, cursor: canRedeem ? 'pointer' : 'not-allowed' }} onClick={handleRedeemPoints}>Đổi điểm</button>
                }
              </div>
            </div>
          ) : null}

          {searchMessage.includes('Không tìm thấy') ? (
            <div style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 16, border: '1px dashed #F59E0B', background: '#FFFBEB' }}>
              <div style={{ color: '#9CA3AF', fontSize: '0.92rem' }}>Không tìm thấy khách hàng. Đăng ký nhanh ngay tại quầy:</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) auto', gap: 12 }}>
                <input value={registerName} onChange={(e) => setRegisterName(e.target.value)} placeholder="Tên khách hàng" style={inputStyle} />
                <input value={registerPhone} onChange={(e) => setRegisterPhone(e.target.value)} placeholder="Số điện thoại" style={inputStyle} />
                <button type="button" style={primaryButtonStyle} onClick={handleRegisterCustomer} disabled={isLoading}>
                  {isLoading ? '...' : 'Đăng ký'}
                </button>
              </div>
            </div>
          ) : null}

          {panelMessage ? <div style={hintStyle}>{panelMessage}</div> : null}
        </div>
      )}
    </section>
  );
}

const labelStyle: CSSProperties = { display: 'block', marginBottom: 8, fontWeight: 700, color: '#1C1C1C' };
const inputStyle: CSSProperties = { width: '100%', height: 48, borderRadius: 14, border: '1px solid #E5E7EB', background: '#F9FAFB', padding: '0 14px', outline: 'none', fontSize: '1rem' };
const primaryButtonStyle: CSSProperties = { minWidth: 100, minHeight: 44, borderRadius: 12, border: 'none', background: '#DA291C', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' };
const secondaryButtonStyle: CSSProperties = { minWidth: 100, minHeight: 44, borderRadius: 12, border: '1px solid #E5E7EB', background: '#FFFFFF', color: '#1C1C1C', fontWeight: 800, cursor: 'pointer' };
const hintStyle: CSSProperties = { color: '#6B7280', fontSize: '0.92rem', lineHeight: 1.6 };
const customerCardStyle: CSSProperties = { border: '1px solid #E5E7EB', borderRadius: 16, padding: 16, background: '#F9FAFB', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' };

import { useMemo, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePosApi } from '../../../lib/usePosApi';

export function ShiftSummaryPage() {
  const navigate = useNavigate();
  const { currentShift, isShiftOpen, orders, closeShift } = usePosApi();
  const [closingCash, setClosingCash] = useState('');
  const [closeMessage, setCloseMessage] = useState('');
  const [isClosing, setIsClosing] = useState(false);

  const shiftStats = useMemo(() => {
    const activeOrder = orders[0];
    return {
      openOrders: activeOrder ? 1 : 0,
      itemCount: activeOrder?.items.length ?? 0,
      pendingTotal: activeOrder?.total ?? 0,
    };
  }, [orders]);

  const handleCloseShift = async () => {
    const cash = Number(closingCash.replace(/\D/g, '') || '0');
    if (cash <= 0) {
      setCloseMessage('Nhập tiền kết ca hợp lệ.');
      return;
    }
    setIsClosing(true);
    setCloseMessage('');
    try {
      const result = await closeShift(cash);
      setCloseMessage(result?.message ?? (result?.success ? 'Đóng ca thành công.' : 'Không đóng được ca.'));
      if (result?.success) setClosingCash('');
    } catch {
      setCloseMessage('Lỗi kết nối khi đóng ca.');
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <div>
          <div style={eyebrowStyle}>SHIFT MANAGEMENT</div>
          <h1 style={titleStyle}>Ca làm việc</h1>
          <p style={descStyle}>Theo dõi trạng thái ca hiện tại và đóng ca qua API SQL Server.</p>
        </div>
        <button type="button" onClick={() => navigate('/staff/pos')} style={secondaryButtonStyle}>
          Quay về POS
        </button>
      </div>

      <div style={cardStyle}>
        <div style={gridStyle}>
          <InfoCard label="Trạng thái" value={isShiftOpen ? 'Đang mở' : 'Đã đóng'} accent={isShiftOpen ? '#027A48' : '#B42318'} />
          <InfoCard label="Tên ca" value={currentShift?.shiftName ?? 'Chưa có dữ liệu'} />
          <InfoCard label="Tiền đầu ca" value={currentShift ? formatCurrency(currentShift.openingCash) : '0đ'} />
          <InfoCard label="Mở lúc" value={currentShift ? formatDate(currentShift.openedAt) : '--'} />
        </div>
      </div>

      <div style={{ ...cardStyle, marginTop: 18 }}>
        <div style={sectionTitleStyle}>Tổng quan ca hiện tại</div>
        <div style={gridStyle}>
          <StatCard label="Đơn đang mở" value={String(shiftStats.openOrders)} iconClass="ti-receipt" />
          <StatCard label="Món trong đơn" value={String(shiftStats.itemCount)} iconClass="ti-check-box" />
          <StatCard label="Tổng chờ thanh toán" value={formatCurrency(shiftStats.pendingTotal)} iconClass="ti-wallet" />
        </div>
      </div>

      {isShiftOpen ? (
        <div style={{ ...cardStyle, marginTop: 18 }}>
          <div style={sectionTitleStyle}>Đóng ca</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              value={closingCash}
              onChange={(e) => setClosingCash(e.target.value)}
              placeholder="Tiền mặt kết ca"
              style={inputStyle}
            />
            <button
              type="button"
              onClick={handleCloseShift}
              disabled={isClosing}
              style={{ ...primaryButtonStyle, opacity: isClosing ? 0.6 : 1 }}
            >
              {isClosing ? 'Đang đóng ca...' : 'Đóng ca ngay'}
            </button>
          </div>
          {closeMessage ? <p style={{ marginTop: 12, color: '#374151' }}>{closeMessage}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function InfoCard({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div>
      <div style={{ color: '#6B7280', fontSize: '0.88rem', marginBottom: 6 }}>{label}</div>
      <div style={{ fontWeight: 900, fontSize: '1.15rem', color: accent ?? '#111827' }}>{value}</div>
    </div>
  );
}

function StatCard({ label, value, iconClass }: { label: string; value: string; iconClass: string }) {
  return (
    <div style={statCardStyle}>
      <i className={iconClass} style={{ fontSize: '1.4rem', color: '#DA291C' }} />
      <div style={{ color: '#6B7280', fontSize: '0.88rem' }}>{label}</div>
      <div style={{ fontWeight: 900, fontSize: '1.35rem' }}>{value}</div>
    </div>
  );
}

function formatCurrency(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(Math.max(0, Math.round(value)))}đ`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('vi-VN');
}

const pageStyle: CSSProperties = { padding: 24, minHeight: '100vh', background: '#F3F4F6' };
const headerStyle: CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 18, flexWrap: 'wrap' };
const eyebrowStyle: CSSProperties = { color: '#DA291C', fontWeight: 800, fontSize: '0.82rem', letterSpacing: '0.08em' };
const titleStyle: CSSProperties = { margin: '6px 0', fontSize: '2rem', fontWeight: 900 };
const descStyle: CSSProperties = { margin: 0, color: '#6B7280', maxWidth: 560 };
const cardStyle: CSSProperties = { background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 12px 28px rgba(28,28,28,0.08)' };
const gridStyle: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 };
const sectionTitleStyle: CSSProperties = { fontWeight: 900, fontSize: '1.1rem', marginBottom: 14 };
const statCardStyle: CSSProperties = { border: '1px solid #E5E7EB', borderRadius: 16, padding: 16, background: '#FAFAFA', display: 'grid', gap: 8 };
const primaryButtonStyle: CSSProperties = { minHeight: 44, padding: '0 18px', borderRadius: 12, border: 'none', background: '#DA291C', color: '#fff', fontWeight: 800, cursor: 'pointer' };
const secondaryButtonStyle: CSSProperties = { minHeight: 44, padding: '0 18px', borderRadius: 12, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 800, cursor: 'pointer' };
const inputStyle: CSSProperties = { flex: '1 1 220px', minHeight: 44, borderRadius: 12, border: '1px solid #E5E7EB', padding: '0 14px', fontSize: '1rem' };

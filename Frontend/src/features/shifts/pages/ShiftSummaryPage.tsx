import { useMemo, useState, useEffect, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePosApi } from '../../../lib/usePosApi';
import { shiftApi, type ApiShift, type ApiShiftStats } from '../../../lib/posApi';

export function ShiftSummaryPage() {
  const navigate = useNavigate();
  const { currentShift, isShiftOpen, orders, closeShift } = usePosApi();
  const [lastClosedShift, setLastClosedShift] = useState<ApiShift | null>(null);
  const [shiftStats, setShiftStats] = useState<ApiShiftStats | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!isShiftOpen) {
      shiftApi.getHistory()
        .then((history) => {
          if (history && history.length > 0) {
            setLastClosedShift(history[0]);
          }
        })
        .catch((err) => console.error('Lỗi khi lấy lịch sử ca:', err));
    } else {
      setLastClosedShift(null);
    }
  }, [isShiftOpen]);

  const displayShift = isShiftOpen ? currentShift : lastClosedShift;

  useEffect(() => {
    if (!displayShift?.shiftID) {
      setShiftStats(null);
      return undefined;
    }

    const fetchStats = () => {
      shiftApi.getStats(displayShift.shiftID)
        .then((stats) => {
          setShiftStats(stats);
        })
        .catch((err) => console.error('Lỗi khi lấy thống kê ca:', err));
    };

    fetchStats();

    if (isShiftOpen) {
      const interval = setInterval(fetchStats, 4000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [displayShift?.shiftID, isShiftOpen]);

  const handleCloseShiftHeader = async () => {
    const confirm = window.confirm("Bạn có chắc chắn muốn đóng ca làm việc hiện tại ngay lập tức? Hệ thống sẽ tự động kết ca và tính toán doanh thu.");
    if (!confirm) return;

    setIsClosing(true);
    try {
      const result = await closeShift(0);
      if (result?.success && result?.data) {
        setLastClosedShift(result.data);
        window.alert("Đã đóng ca thành công!");
      } else {
        window.alert(result?.message || "Đóng ca thất bại.");
      }
    } catch (error: any) {
      console.error(error);
      const errMsg = error?.response?.data?.message || error?.response?.data?.Message || error?.message || "Lỗi hệ thống khi đóng ca.";
      window.alert(errMsg);
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div style={pageStyle}>
      {/* Block 1: Thẻ Tiêu đề & Nút bấm (Header Card) */}
      <div style={headerCardStyle}>
        {/* Hàng ngang chứa eyebrow bên trái và các nút thao tác bên phải */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: 16 }}>
          <div style={eyebrowStyle}>SHIFT MANAGEMENT</div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button type="button" onClick={() => navigate('/staff/pos')} style={secondaryButtonStyle}>
              Quay về POS
            </button>
            <button
              type="button"
              onClick={handleCloseShiftHeader}
              disabled={!isShiftOpen || isClosing}
              style={{
                ...primaryButtonStyle,
                background: isShiftOpen
                  ? 'linear-gradient(180deg, #FF5A3D 0%, #DA291C 100%)'
                  : '#EE8C85',
                opacity: isClosing || !isShiftOpen ? 0.65 : 1,
                cursor: isShiftOpen ? 'pointer' : 'not-allowed',
              }}
            >
              {isClosing ? 'Đang đóng...' : 'Đóng ca ngay'}
            </button>
          </div>
        </div>

        {/* Tiêu đề chính */}
        <h1 style={titleStyle}>Ca làm việc</h1>
        
        {/* Mô tả phụ */}
        <p style={descStyle}>Theo dõi trạng thái ca hiện tại, số đơn đã xử lý và thao tác đóng ca nhanh cho VNL FastFood.</p>
      </div>

      {/* Block 2: Hộp chứa Grid 4 thẻ thông tin nhỏ */}
      <div style={cardStyle}>
        <div style={gridStyle}>
          <InfoCard label="Trạng thái" value={isShiftOpen ? 'Đang mở' : 'Đã đóng'} accent={isShiftOpen ? '#027A48' : '#B42318'} />
          <InfoCard label="Tên ca" value={displayShift?.shiftName ?? 'Chưa có dữ liệu'} />
          <InfoCard label="Tiền đầu ca" value={displayShift ? formatCurrency(displayShift.openingCash) : '0đ'} />
          <InfoCard label="Mở lúc" value={displayShift ? formatDate(displayShift.openedAt) : '--'} />
        </div>
      </div>

      {/* Block 3: Hộp chứa Grid 3 thẻ thống kê màu đen */}
      <div style={{ ...cardStyle, marginTop: 18 }}>
        <div style={sectionTitleStyle}>Tổng quan ca hiện tại</div>
        <div style={gridStyle}>
          <StatCard
            label="Đơn đang mở"
            value={String(shiftStats?.openOrdersCount ?? 0)}
            iconClass="ti-receipt"
          />
          <StatCard
            label="Đơn đã hoàn tất"
            value={String(shiftStats?.completedOrdersCount ?? 0)}
            iconClass="ti-check-box"
          />
          <StatCard
            label="Doanh thu đã chốt"
            value={formatCurrency(shiftStats?.totalRevenue ?? 0)}
            iconClass="ti-wallet"
            subtext={`Tiền mặt: ${formatCurrency(shiftStats?.cashRevenue ?? 0)} • Chuyển khoản: ${formatCurrency(shiftStats?.transferRevenue ?? 0)}`}
          />
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div
      style={{
        background: '#F9FAFB',
        border: '1px solid #E5E7EB',
        borderRadius: 18,
        padding: 18,
      }}
    >
      <div style={{ color: '#6B7280', fontSize: '0.85rem', marginBottom: 6 }}>{label}</div>
      <div style={{ fontWeight: 900, fontSize: '1.2rem', color: accent ?? '#111827' }}>{value}</div>
    </div>
  );
}

function StatCard({
  label,
  value,
  iconClass,
  subtext,
}: {
  label: string;
  value: string;
  iconClass: string;
  subtext?: string;
}) {
  return (
    <div style={statCardStyle}>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 14,
          background: 'rgba(255, 255, 255, 0.12)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <i className={iconClass} style={{ fontSize: '1.2rem', color: '#FFFFFF' }} />
      </div>
      <div>
        <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.85rem', marginBottom: 8 }}>
          {label}
        </div>
        <div style={{ fontWeight: 900, fontSize: '1.6rem', color: '#FFFFFF', lineHeight: 1.15 }}>
          {value}
        </div>
        {subtext ? (
          <div style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.78rem', marginTop: 6, fontWeight: 500 }}>
            {subtext}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function formatCurrency(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(Math.max(0, Math.round(value)))}đ`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('vi-VN');
}

const pageStyle: CSSProperties = { padding: 24, minHeight: '100vh', background: '#F2F3F5' };

const headerCardStyle: CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 28,
  padding: 24,
  boxShadow: '0 18px 42px rgba(15, 23, 42, 0.06)',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  marginBottom: 18,
};

const eyebrowStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: '#FFF4CC',
  color: '#9A6700',
  fontWeight: 900,
  fontSize: '0.8rem',
  height: 32,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
};

const titleStyle: CSSProperties = { margin: '6px 0', fontSize: '2.2rem', fontWeight: 900, color: '#111827' };
const descStyle: CSSProperties = { margin: 0, color: '#667085', maxWidth: 560, lineHeight: 1.7 };
const cardStyle: CSSProperties = { background: '#FFFFFF', borderRadius: 28, padding: 24, boxShadow: '0 18px 42px rgba(15, 23, 42, 0.06)' };
const gridStyle: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 };
const sectionTitleStyle: CSSProperties = { fontWeight: 900, fontSize: '1.3rem', marginBottom: 18, color: '#111827' };

const statCardStyle: CSSProperties = {
  background: '#111827',
  color: '#FFFFFF',
  borderRadius: 20,
  minHeight: 136,
  padding: 20,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

const primaryButtonStyle: CSSProperties = {
  height: 50,
  minHeight: 50,
  padding: '0 18px',
  borderRadius: 16,
  border: 'none',
  background: 'linear-gradient(180deg, #FF5A3D 0%, #DA291C 100%)',
  color: '#fff',
  fontWeight: 900,
  cursor: 'pointer',
};

const secondaryButtonStyle: CSSProperties = {
  height: 50,
  minHeight: 50,
  padding: '0 18px',
  borderRadius: 16,
  border: '1px solid #D0D5DD',
  background: '#fff',
  color: '#111827',
  fontWeight: 800,
  cursor: 'pointer',
};

const inputStyle: CSSProperties = { flex: '1 1 220px', minHeight: 44, borderRadius: 12, border: '1px solid #E5E7EB', padding: '0 14px', fontSize: '1rem' };

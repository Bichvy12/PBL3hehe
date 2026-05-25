import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../../api/axiosClient';

// Tách biệt instance axios cho trang mock-pay để tránh đè interceptor của thu ngân
const publicAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function MockPaymentPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderInfo, setOrderInfo] = useState<{ orderCode: string; total: number; status: string } | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setError('Thiếu mã tham chiếu đơn hàng (orderId).');
      setLoading(false);
      return;
    }

    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        const res = await publicAxios.get(`/Order/${orderId}/mock-details`);
        if (res.data && res.data.ok) {
          setOrderInfo(res.data);
          if (res.data.status === 'completed') {
            setPaymentSuccess(true);
          }
        } else {
          setError('Không tìm thấy thông tin đơn hàng.');
        }
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data?.message || 'Có lỗi xảy ra khi tải thông tin đơn hàng.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const handlePay = async () => {
    if (!orderId || !orderInfo || paying) return;

    try {
      setPaying(true);
      setError(null);
      
      const payload = {
        paymentMethod: 'transfer',
        receivedAmount: orderInfo.total,
        printReceipt: true
      };

      const res = await publicAxios.post(`/Order/${orderId}/mock-checkout`, payload);
      if (res.data && res.data.ok) {
        setPaymentSuccess(true);
      } else {
        setError(res.data?.message || 'Thanh toán thất bại.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Không thể thực hiện thanh toán. Vui lòng thử lại.');
    } finally {
      setPaying(false);
    }
  };

  const formatter = new Intl.NumberFormat('vi-VN');
  const formatCurrency = (val: number) => `${formatter.format(val)}đ`;

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={spinnerStyle}></div>
          <p style={{ marginTop: 16, fontWeight: 600, color: '#475569' }}>Đang tải thông tin giao dịch...</p>
        </div>
      </div>
    );
  }

  if (error && !paymentSuccess) {
    return (
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={errorIconStyle}>✕</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#B91C1C', margin: '14px 0 8px' }}>Lỗi giao dịch</h2>
          <p style={{ color: '#64748B', lineHeight: 1.6, marginBottom: 20 }}>{error}</p>
          <button 
            type="button" 
            onClick={() => window.location.reload()}
            style={primaryButtonStyle}
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        {paymentSuccess ? (
          <div style={{ textAlign: 'center', animation: 'fadeIn 0.6s ease-out' }}>
            <div style={successCircleStyle}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#1E293B', margin: '20px 0 8px' }}>Thanh toán thành công</h2>
            <p style={{ color: '#64748B', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24 }}>
              Cảm ơn quý khách! Hóa đơn đã được gửi về hệ thống thu ngân của cửa hàng.
            </p>
            <div style={dividerStyle}></div>
            <div style={{ display: 'grid', gap: 10, textAlign: 'left', marginTop: 16 }}>
              <div style={rowStyle}>
                <span style={labelStyle}>Mã đơn hàng</span>
                <span style={valueStyle}>{orderInfo?.orderCode}</span>
              </div>
              <div style={rowStyle}>
                <span style={labelStyle}>Số tiền đã trả</span>
                <span style={{ ...valueStyle, color: '#16A34A', fontSize: '1.15rem' }}>
                  {orderInfo ? formatCurrency(orderInfo.total) : '0đ'}
                </span>
              </div>
              <div style={rowStyle}>
                <span style={labelStyle}>Phương thức</span>
                <span style={valueStyle}>Chuyển khoản (QR code)</span>
              </div>
            </div>
            <p style={{ color: '#94A3B8', fontSize: '0.8rem', marginTop: 24 }}>
              Bạn có thể đóng trình duyệt này.
            </p>
          </div>
        ) : (
          <div>
            <div style={headerStyle}>
              <div style={logoIconStyle}>🍟</div>
              <h1 style={titleStyle}>VNL FastFood</h1>
              <p style={subtitleStyle}>Cổng thanh toán trực tuyến</p>
            </div>

            <div style={amountCardStyle}>
              <span style={{ fontSize: '0.88rem', color: '#64748B', fontWeight: 600 }}>Số tiền cần thanh toán</span>
              <strong style={amountTextStyle}>
                {orderInfo ? formatCurrency(orderInfo.total) : '0đ'}
              </strong>
            </div>

            <div style={{ display: 'grid', gap: 12, margin: '20px 0' }}>
              <div style={rowStyle}>
                <span style={labelStyle}>Đơn hàng</span>
                <span style={valueStyle}>{orderInfo?.orderCode}</span>
              </div>
              <div style={rowStyle}>
                <span style={labelStyle}>Nhà cung cấp</span>
                <span style={valueStyle}>VNL FastFood Co., Ltd</span>
              </div>
              <div style={rowStyle}>
                <span style={labelStyle}>Nội dung</span>
                <span style={valueStyle}>Thanh toan hoa don {orderInfo?.orderCode}</span>
              </div>
            </div>

            <div style={dividerStyle}></div>

            {error && (
              <p style={{ color: '#EF4444', fontSize: '0.9rem', marginBottom: 12, textAlign: 'center', fontWeight: 600 }}>
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handlePay}
              disabled={paying}
              style={{
                ...primaryButtonStyle,
                background: paying ? '#94A3B8' : 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                cursor: paying ? 'not-allowed' : 'pointer',
              }}
            >
              {paying ? 'Đang xử lý...' : 'Thanh toán'}
            </button>

            <p style={{ color: '#94A3B8', fontSize: '0.82rem', textAlign: 'center', marginTop: 14, lineHeight: 1.5 }}>
              * Đây là trang thanh toán giả lập thuộc dự án VNL FastFood. Không liên kết với bất kỳ ngân hàng hay tổ chức tài chính nào.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Styles (Aesthetic HSL Mobile Design) ─────────────────────

const containerStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #EEF2F6 0%, #D8E2ED 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 16,
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 420,
  background: 'rgba(255, 255, 255, 0.85)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.6)',
  borderRadius: 24,
  boxShadow: '0 20px 40px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(0, 0, 0, 0.02)',
  padding: 30,
};

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: 24,
};

const logoIconStyle: React.CSSProperties = {
  fontSize: '2.5rem',
  marginBottom: 10,
};

const titleStyle: React.CSSProperties = {
  fontSize: '1.45rem',
  fontWeight: 900,
  color: '#0F172A',
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  color: '#64748B',
  margin: '4px 0 0',
  fontWeight: 500,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const amountCardStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
  borderRadius: 16,
  padding: 20,
  textAlign: 'center',
  border: '1px solid #E2E8F0',
  marginBottom: 24,
};

const amountTextStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '2.1rem',
  fontWeight: 900,
  color: '#2563EB',
  marginTop: 6,
  letterSpacing: '-0.5px',
};

const dividerStyle: React.CSSProperties = {
  height: 1,
  background: '#E2E8F0',
  margin: '20px 0',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 12,
};

const labelStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: '0.9rem',
  fontWeight: 500,
};

const valueStyle: React.CSSProperties = {
  color: '#1E293B',
  fontSize: '0.9rem',
  fontWeight: 700,
};

const primaryButtonStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 52,
  borderRadius: 16,
  border: 'none',
  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
  color: '#FFFFFF',
  fontWeight: 800,
  fontSize: '1.02rem',
  boxShadow: '0 10px 20px rgba(37, 99, 235, 0.15)',
  transition: 'transform 0.2s, box-shadow 0.2s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textTransform: 'none',
};

const spinnerStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  border: '3px solid #E2E8F0',
  borderTop: '3px solid #2563EB',
  borderRadius: '50%',
  margin: '0 auto',
  animation: 'spin 1s linear infinite',
};

const errorIconStyle: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: '50%',
  background: '#FEF2F2',
  color: '#EF4444',
  fontSize: '1.8rem',
  display: 'grid',
  placeItems: 'center',
  margin: '0 auto',
  border: '2px solid #FEE2E2',
};

const successCircleStyle: React.CSSProperties = {
  width: 80,
  height: 80,
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)',
  boxShadow: '0 10px 20px rgba(22, 163, 74, 0.2)',
  display: 'grid',
  placeItems: 'center',
  margin: '0 auto',
};

// Add standard keyframe animation in code as simple css inject if needed, or rely on react rendering
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

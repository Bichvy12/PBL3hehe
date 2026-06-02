import { useState } from 'react';

type CloseShiftModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirmClose: () => Promise<{ success: boolean; message: string } | undefined>;
  exitTypeLabel: string; // "đăng xuất" hoặc "về landing page"
};

export function CloseShiftModal({ isOpen, onClose, onConfirmClose, exitTypeLabel }: CloseShiftModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleCloseShift = async () => {
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const result = await onConfirmClose();
      if (result && !result.success) {
        setErrorMsg(result.message);
      }
    } catch {
      setErrorMsg('Lỗi kết nối. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 900, color: '#1C1C1C' }}>
            Xác nhận đóng ca
          </h2>
          <button 
            type="button" 
            onClick={onClose} 
            style={{ 
              width: 32, 
              height: 32, 
              borderRadius: 999, 
              border: '1px solid #E5E7EB', 
              background: '#FFFFFF', 
              cursor: 'pointer', 
              fontSize: '1.2rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: 20, fontSize: '0.98rem', color: '#374151', lineHeight: 1.6 }}>
          Ca làm việc của bạn vẫn đang mở. Bạn có chắc chắn muốn đóng ca và <strong>{exitTypeLabel}</strong>? 
          <br />
          <span style={{ color: '#6B7280', fontSize: '0.9rem', display: 'block', marginTop: 8 }}>
            * Hệ thống sẽ tự động tính toán tổng doanh thu và cập nhật trạng thái ca làm việc thành đã đóng.
          </span>
        </div>

        {errorMsg ? (
          <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 10, background: '#FFF1F2', color: '#DA291C', fontWeight: 700, fontSize: '0.92rem' }}>
            {errorMsg}
          </div>
        ) : null}

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" onClick={onClose} disabled={isSubmitting}
            style={{ flex: 1, minHeight: 46, borderRadius: 12, border: '1px solid #E5E7EB', background: '#FFFFFF', color: '#374151', fontWeight: 800, cursor: 'pointer' }}>
            Hủy / Ở lại POS
          </button>
          <button type="button" onClick={handleCloseShift} disabled={isSubmitting}
            style={{ flex: 1, minHeight: 46, borderRadius: 12, border: 'none', background: isSubmitting ? '#F87171' : '#DA291C', color: '#FFFFFF', fontWeight: 800, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}>
            {isSubmitting ? 'Đang đóng ca...' : 'Đóng ca & Thoát'}
          </button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed', inset: 0,
  background: 'rgba(28, 28, 28, 0.55)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 9999, padding: 24,
};

const modalStyle: React.CSSProperties = {
  width: '100%', maxWidth: 420,
  background: '#ffffff', borderRadius: 20,
  boxShadow: '0 24px 48px rgba(28, 28, 28, 0.24)',
  padding: 24,
};

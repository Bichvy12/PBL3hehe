import { useEffect, useState } from 'react';

type RejectReason =
  | 'Hết món'
  | 'Tạm ngưng phục vụ'
  | 'Ngoài khu vực giao hàng'
  | 'Quá tải / quá thời gian phục vụ'
  | 'Lý do khác';

type RejectOrderModalProps = {
  isOpen: boolean;
  orderCode?: string;
  onClose: () => void;
  onConfirm: (payload: { reason: RejectReason; note: string }) => void;
};

const rejectReasons: RejectReason[] = [
  'Hết món',
  'Tạm ngưng phục vụ',
  'Ngoài khu vực giao hàng',
  'Quá tải / quá thời gian phục vụ',
  'Lý do khác',
];

export function RejectOrderModal({
  isOpen,
  orderCode,
  onClose,
  onConfirm,
}: RejectOrderModalProps) {
  const [selectedReason, setSelectedReason] = useState<RejectReason>('Hết món');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setSelectedReason('Hết món');
      setNote('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(28, 28, 28, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 1000,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          background: '#FFFFFF',
          borderRadius: 24,
          boxShadow: '0 24px 60px rgba(28, 28, 28, 0.24)',
          padding: 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 16,
            alignItems: 'flex-start',
            marginBottom: 18,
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
                background: '#FFF1F2',
                color: '#DA291C',
                fontWeight: 800,
                fontSize: '0.78rem',
                marginBottom: 10,
              }}
            >
              REJECT ORDER
            </div>

            <h2
              style={{
                margin: '0 0 6px',
                fontSize: '1.5rem',
                fontWeight: 900,
                color: '#1C1C1C',
              }}
            >
              Từ chối đơn {orderCode ?? ''}
            </h2>

            <p
              style={{
                margin: 0,
                color: '#6B7280',
                lineHeight: 1.6,
              }}
            >
              Chọn lý do từ chối rõ ràng để nhân viên và khách hàng theo dõi đúng tình trạng đơn.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={iconButtonStyle}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'grid', gap: 12, marginBottom: 18 }}>
          {rejectReasons.map((reason) => {
            const active = reason === selectedReason;

            return (
              <button
                key={reason}
                type="button"
                onClick={() => setSelectedReason(reason)}
                style={{
                  width: '100%',
                  minHeight: 50,
                  borderRadius: 14,
                  border: active ? '1px solid #DA291C' : '1px solid #E5E7EB',
                  background: active ? '#FFF5F2' : '#FFFFFF',
                  color: active ? '#DA291C' : '#1C1C1C',
                  fontWeight: 800,
                  cursor: 'pointer',
                  textAlign: 'left',
                  padding: '0 14px',
                }}
              >
                {reason}
              </button>
            );
          })}
        </div>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              display: 'block',
              fontWeight: 800,
              color: '#1C1C1C',
              marginBottom: 8,
            }}
          >
            Ghi chú thêm
          </label>

          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Nhập ghi chú bổ sung nếu cần..."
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
            onClick={onClose}
            style={ghostButtonStyle}
          >
            Huỷ
          </button>

          <button
            type="button"
            onClick={() => onConfirm({ reason: selectedReason, note })}
            style={dangerButtonStyle}
          >
            Xác nhận từ chối
          </button>
        </div>
      </div>
    </div>
  );
}

const iconButtonStyle: React.CSSProperties = {
  width: 42,
  height: 42,
  borderRadius: 12,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  cursor: 'pointer',
  fontWeight: 800,
};

const ghostButtonStyle: React.CSSProperties = {
  minWidth: 110,
  minHeight: 46,
  borderRadius: 12,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  color: '#1C1C1C',
  fontWeight: 800,
  cursor: 'pointer',
};

const dangerButtonStyle: React.CSSProperties = {
  minWidth: 160,
  minHeight: 46,
  borderRadius: 12,
  border: 'none',
  background: '#DA291C',
  color: '#FFFFFF',
  fontWeight: 800,
  cursor: 'pointer',
};
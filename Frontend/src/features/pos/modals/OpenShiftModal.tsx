import { useMemo, useState } from 'react';

type ShiftName = 'Ca sáng' | 'Ca chiều' | 'Ca tối';

type OpenShiftModalProps = {
  isOpen: boolean;
  onOpen: (payload: {
    shiftName: string;
    openingCash: number;
    cashierPhone?: string;
  }) => Promise<{ success: boolean; message: string } | undefined>;
};

const shiftOptions: ShiftName[] = ['Ca sáng', 'Ca chiều', 'Ca tối'];

export function OpenShiftModal({ isOpen, onOpen }: OpenShiftModalProps) {
  const [selectedShift, setSelectedShift] = useState<ShiftName>('Ca sáng');
  const [cashInput, setCashInput] = useState('0');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const formattedCash = useMemo(() => {
    const value = Number(cashInput || '0');
    if (Number.isNaN(value)) return '0';
    return new Intl.NumberFormat('vi-VN').format(value);
  }, [cashInput]);

  if (!isOpen) return null;

  const appendDigit = (digit: string) => {
    setCashInput((prev) => (prev === '0' ? digit : `${prev}${digit}`));
  };

  const clearInput = () => setCashInput('0');

  const backspace = () => {
    setCashInput((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  };

  const handleOpenShift = async () => {
    const openingCash = Number(cashInput);
    if (!openingCash || openingCash <= 0) {
      setErrorMsg('Vui lòng nhập tiền đầu ca hợp lệ.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const result = await onOpen({ shiftName: selectedShift, openingCash });
      if (result && !result.success) {
        setErrorMsg(result.message);
      }
    } catch {
      setErrorMsg('Lỗi kết nối. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const keypadValues = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '000', '0'];

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 900, color: '#1C1C1C' }}>
            Mở ca làm việc
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 18 }}>
          {shiftOptions.map((shift) => (
            <button
              key={shift}
              type="button"
              onClick={() => setSelectedShift(shift)}
              style={{
                minHeight: 44,
                borderRadius: 12,
                border: '1px solid #E5E7EB',
                background: selectedShift === shift ? '#FFC72C' : '#F9FAFB',
                borderColor: selectedShift === shift ? '#FFC72C' : '#E5E7EB',
                color: '#1C1C1C',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {shift}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: 18 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 700, color: '#1C1C1C' }}>
            Tiền quỹ đầu ca
          </label>
          <div style={{ minHeight: 52, borderRadius: 14, background: '#F5F5F5', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: '1.2rem', fontWeight: 800, color: '#DA291C' }}>
            {formattedCash} đ
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 18 }}>
          {keypadValues.map((value) => (
            <button key={value} type="button" onClick={() => appendDigit(value)}
              style={{ minHeight: 56, borderRadius: 12, border: '1px solid #E5E7EB', background: '#FFFFFF', color: '#1C1C1C', fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}>
              {value}
            </button>
          ))}
          <button type="button" onClick={backspace}
            style={{ minHeight: 56, borderRadius: 12, border: '1px solid #FECACA', background: '#FFF1F2', color: '#DA291C', fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}>
            ←
          </button>
        </div>

        {errorMsg ? (
          <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 10, background: '#FFF1F2', color: '#DA291C', fontWeight: 700, fontSize: '0.92rem' }}>
            {errorMsg}
          </div>
        ) : null}

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" onClick={clearInput}
            style={{ flex: 1, minHeight: 50, borderRadius: 12, border: '1px solid #E5E7EB', background: '#FFFFFF', color: '#1C1C1C', fontWeight: 800, cursor: 'pointer' }}>
            Xóa
          </button>
          <button type="button" onClick={handleOpenShift} disabled={isSubmitting}
            style={{ flex: 1, minHeight: 50, borderRadius: 12, border: 'none', background: isSubmitting ? '#F87171' : '#DA291C', color: '#FFFFFF', fontWeight: 800, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}>
            {isSubmitting ? 'Đang mở ca...' : 'Mở ca'}
          </button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed', inset: 0,
  background: 'rgba(28, 28, 28, 0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 999, padding: 24,
};

const modalStyle: React.CSSProperties = {
  width: '100%', maxWidth: 460,
  background: '#ffffff', borderRadius: 20,
  boxShadow: '0 24px 48px rgba(28, 28, 28, 0.16)',
  padding: 24,
};

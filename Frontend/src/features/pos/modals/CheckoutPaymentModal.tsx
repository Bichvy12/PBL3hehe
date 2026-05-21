import React, { useEffect, useMemo, useState } from 'react';
import type { CheckoutPaymentPayload, PaymentMethod, StoreOrder } from '../../../types';
import axiosClient from '../../../api/axiosClient';

type CheckoutPaymentModalProps = {
  isOpen: boolean;
  order: StoreOrder | undefined;
  onClose: () => void;
  onComplete: (payload: CheckoutPaymentPayload) => void;
};

type MethodMeta = {
  value: PaymentMethod;
  label: string;
  color: string;
  description: string;
  referenceLabel?: string;
};

const paymentMethods: MethodMeta[] = [
  {
    value: 'cash',
    label: 'Tiá»n máº·t',
    color: '#16A34A',
    description: 'Nháº­p sá»‘ tiá»n khÃ¡ch Ä‘Æ°a vÃ  há»‡ thá»‘ng tá»± tÃ­nh tiá»n thá»«a.',
  },
  {
    value: 'viettelpay',
    label: 'ViettelPay',
    color: '#1D4ED8',
    description: 'XÃ¡c nháº­n thanh toÃ¡n qua vÃ­ ViettelPay hoáº·c quÃ©t QR ná»™i bá»™.',
    referenceLabel: 'MÃ£ giao dá»‹ch ViettelPay',
  },
  {
    value: 'zalopay',
    label: 'ZaloPay',
    color: '#0284C7',
    description: 'Ghi nháº­n thanh toÃ¡n ZaloPay vÃ  Ä‘á»‘i soÃ¡t theo mÃ£ tham chiáº¿u.',
    referenceLabel: 'MÃ£ giao dá»‹ch ZaloPay',
  },
  {
    value: 'momo',
    label: 'MoMo',
    color: '#DB2777',
    description: 'DÃ¹ng cho thanh toÃ¡n vÃ­ MoMo hoáº·c QR tÄ©nh táº¡i quáº§y.',
    referenceLabel: 'MÃ£ giao dá»‹ch MoMo',
  },
  {
    value: 'atm',
    label: 'ATM',
    color: '#0F766E',
    description: 'KhÃ¡ch thanh toÃ¡n báº±ng tháº» ATM ná»™i Ä‘á»‹a qua mÃ¡y POS.',
    referenceLabel: 'MÃ£ mÃ¡y POS / ATM slip',
  },
  {
    value: 'visa',
    label: 'VISA',
    color: '#7C3AED',
    description: 'Thanh toÃ¡n tháº» VISA, cÃ³ thá»ƒ lÆ°u 4 sá»‘ cuá»‘i Ä‘á»ƒ Ä‘á»‘i soÃ¡t.',
    referenceLabel: '4 sá»‘ cuá»‘i tháº» / slip VISA',
  },
  {
    value: 'master',
    label: 'MASTER',
    color: '#C2410C',
    description: 'Thanh toÃ¡n tháº» MasterCard, dÃ¹ng khi quáº¹t tháº» táº¡i quáº§y.',
    referenceLabel: '4 sá»‘ cuá»‘i tháº» / slip Master',
  },
];

const otherMethods = paymentMethods.filter(
  (method) => !['cash', 'viettelpay', 'zalopay'].includes(method.value),
);

const formatter = new Intl.NumberFormat('vi-VN');

function formatCurrency(value: number) {
  return `${formatter.format(Math.max(0, Math.round(value)))}Ä‘`;
}

function parseAmount(rawValue: string) {
  const onlyDigits = rawValue.replace(/\D/g, '');
  if (!onlyDigits) return 0;
  return Number.parseInt(onlyDigits, 10);
}

function formatInputValue(rawValue: string) {
  const numericValue = parseAmount(rawValue);
  return numericValue ? formatter.format(numericValue) : '';
}

function buildQuickAmounts(amountDue: number) {
  const normalizedDue = Math.ceil(amountDue / 1000) * 1000;

  return [normalizedDue, normalizedDue + 1000, 100000, 200000, 500000].map(
    (value, index, source) => {
      const seen = source.indexOf(value) === index;
      return seen ? value : null;
    },
  ).filter((value): value is number => value !== null);
}

export function CheckoutPaymentModal({
  isOpen,
  order,
  onClose,
  onComplete,
}: CheckoutPaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('cash');
  const [cashInput, setCashInput] = useState('');
  const [vatEnabled, setVatEnabled] = useState(false);
  const [printReceipt, setPrintReceipt] = useState(true);
  const [referenceCode, setReferenceCode] = useState('');
  const [paymentNote, setPaymentNote] = useState('');
  const [showOtherMethods, setShowOtherMethods] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [isLoadingQr, setIsLoadingQr] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setSelectedMethod('cash');
    setVatEnabled(false);
    setPrintReceipt(true);
    setReferenceCode('');
    setPaymentNote('');
    setShowOtherMethods(false);
  }, [isOpen, order?.id]);

  const subtotal = order?.subtotal ?? 0;
  const discount = order?.discount ?? 0;
  const shipping = order?.shippingFee ?? 0;
  const beforeTax = subtotal - discount + shipping;
  const vatAmount = vatEnabled ? Math.round(beforeTax * 0.1) : 0;
  const finalTotal = beforeTax + vatAmount;

  useEffect(() => {
    if (!isOpen) return;

    if (selectedMethod === 'cash') {
      setCashInput(String(finalTotal));
      setQrUrl(null);
      return;
    }

    setCashInput('');

    if (['viettelpay', 'zalopay', 'momo'].includes(selectedMethod) && order?.code) {
      setIsLoadingQr(true);
      axiosClient.get(`/order/generate-qr?amount=${finalTotal}&orderCode=${order.code}`)
        .then(res => setQrUrl(res.data.qrUrl))
        .catch(() => setQrUrl(null))
        .finally(() => setIsLoadingQr(false));
    } else {
      setQrUrl(null);
    }
  }, [selectedMethod, finalTotal, isOpen, order?.code]);

  useEffect(() => {
    if (!isOpen || selectedMethod !== 'cash') return;
    setCashInput((previousValue) => {
      const numeric = parseAmount(previousValue);
      if (numeric === 0 || numeric < finalTotal) {
        return String(finalTotal);
      }
      return previousValue;
    });
  }, [finalTotal, isOpen, selectedMethod]);

  const amountReceived =
    selectedMethod === 'cash' ? parseAmount(cashInput) : finalTotal;
  const amountDue = finalTotal;
  const changeAmount = Math.max(0, amountReceived - amountDue);
  const remainingAmount = Math.max(0, amountDue - amountReceived);

  const activeMethodMeta = useMemo(
    () =>
      paymentMethods.find((method) => method.value === selectedMethod) ??
      paymentMethods[0],
    [selectedMethod],
  );

  const quickAmounts = useMemo(() => buildQuickAmounts(amountDue), [amountDue]);

  if (!isOpen || !order) {
    return null;
  }

  const handleKeypadInput = (key: string) => {
    if (selectedMethod !== 'cash') return;

    if (key === 'C') {
      setCashInput('');
      return;
    }

    setCashInput((previousValue) => {
      const currentDigits = previousValue.replace(/\D/g, '');
      const nextDigits = `${currentDigits}${key}`.replace(/^0+(?=\d)/, '');
      return nextDigits;
    });
  };

  const submitDisabled =
    !order.items.length ||
    amountDue <= 0 ||
    remainingAmount > 0 ||
    (selectedMethod !== 'cash' && referenceCode.trim().length === 0);

  const handleComplete = () => {
    if (submitDisabled) return;

    onComplete({
      orderId: order.id,
      paymentMethod: selectedMethod,
      receivedAmount: amountReceived,
      changeAmount,
      vatEnabled,
      vatAmount,
      finalTotal,
      printReceipt,
      referenceCode: referenceCode.trim() || undefined,
      paymentNote: paymentNote.trim() || undefined,
    });
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={headerStyle}>
          <div>
            <div style={headerTagStyle}>VNL FastFood â€¢ Thanh toÃ¡n táº¡i quáº§y</div>
            <h2 style={headerTitleStyle}>Xá»­ lÃ½ thanh toÃ¡n Ä‘Æ¡n {order.code}</h2>
            <p style={headerSubtitleStyle}>
              HoÃ n táº¥t Ä‘Æ¡n hiá»‡n táº¡i, kiá»ƒm tra sá»‘ pháº£i thu vÃ  xÃ¡c nháº­n thanh toÃ¡n trÆ°á»›c khi táº¡o Ä‘Æ¡n má»›i.
            </p>
          </div>

          <button type="button" onClick={onClose} style={closeButtonStyle}>
            Ã—
          </button>
        </div>

        <div style={contentGridStyle}>
          <section style={leftColumnStyle}>
            <div style={cardStyle}>
              <div style={leftTopMetaStyle}>
                <div style={summaryBadgeStyle}>MÃ³n: {order.items.length}</div>
                <div style={summaryBadgeStyle}>Loáº¡i Ä‘Æ¡n: {order.type === 'in-store' ? 'Táº¡i quáº§y' : order.type}</div>
                {order.customerName ? <div style={summaryBadgeStyle}>KH: {order.customerName}</div> : null}
                {order.customerPhone ? <div style={summaryBadgeStyle}>SÄT: {order.customerPhone}</div> : null}
              </div>

              <div style={orderListStyle}>
                {order.items.map((item) => (
                  <div key={item.id} style={orderRowStyle}>
                    <div>
                      <div style={itemNameStyle}>{item.name}</div>
                      <div style={itemMetaStyle}>
                        SL {item.quantity} â€¢ {formatCurrency(item.unitPrice)} / mÃ³n
                      </div>
                    </div>
                    <div style={itemPriceStyle}>
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={cardStyle}>
              <div style={sectionTitleStyle}>ThÃ´ng tin phÆ°Æ¡ng thá»©c thanh toÃ¡n</div>
              <div
                style={{
                  ...methodHighlightStyle,
                  borderColor: activeMethodMeta.color,
                  background: `${activeMethodMeta.color}12`,
                }}
              >
                <div>
                  <div style={{ ...methodNameStyle, color: activeMethodMeta.color }}>
                    {activeMethodMeta.label}
                  </div>
                  <div style={methodDescriptionStyle}>{activeMethodMeta.description}</div>
                </div>
                <div
                  style={{
                    minWidth: 74,
                    height: 74,
                    borderRadius: 20,
                    background: '#FFFFFF',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.82rem',
                    fontWeight: 900,
                    color: activeMethodMeta.color,
                    border: `1px solid ${activeMethodMeta.color}`,
                  }}
                >
                  {activeMethodMeta.label.toUpperCase()}
                </div>
              </div>

              {selectedMethod === 'cash' ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={cashHintStyle}>
                    DÃ¹ng cÃ¡c nÃºt má»‡nh giÃ¡ nhanh hoáº·c bÃ n phÃ­m sá»‘ Ä‘á»ƒ nháº­p tiá»n khÃ¡ch Ä‘Æ°a.
                  </div>
                  <div style={paymentStatusBoxStyle}>
                    <span>KhÃ¡ch Ä‘Æ°a</span>
                    <strong>{formatCurrency(amountReceived)}</strong>
                  </div>
                  <div style={paymentStatusBoxStyle}>
                    <span>Tiá»n thá»«a</span>
                    <strong style={{ color: '#16A34A' }}>{formatCurrency(changeAmount)}</strong>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 14 }}>
                  {qrUrl && (
                    <div style={{ textAlign: 'center', margin: '10px 0' }}>
                      <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>QuÃ©t mÃ£ Ä‘á»ƒ thanh toÃ¡n</p>
                      {isLoadingQr ? (
                        <div style={{ padding: '20px', background: '#F8FAFC', borderRadius: '14px', border: '1px dashed #CBD5E1' }}>Äang táº¡o mÃ£ QR...</div>
                      ) : (
                        <img src={qrUrl} alt="QR Code" style={{ width: '200px', height: '200px', objectFit: 'contain', border: '1px solid #CBD5E1', borderRadius: '14px', padding: '10px', background: 'white' }} />
                      )}
                    </div>
                  )}

                  <div>
                    <label style={fieldLabelStyle}>{activeMethodMeta.referenceLabel}</label>
                    <input
                      value={referenceCode}
                      onChange={(event) => setReferenceCode(event.target.value)}
                      placeholder={`Nháº­p ${activeMethodMeta.referenceLabel?.toLowerCase()}`}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={fieldLabelStyle}>Ghi chÃº thu ngÃ¢n</label>
                    <textarea
                      value={paymentNote}
                      onChange={(event) => setPaymentNote(event.target.value)}
                      placeholder="VÃ­ dá»¥: khÃ¡ch Ä‘Ã£ quÃ©t QR táº¡i quáº§y, Ä‘Ã£ nháº­n thÃ´ng bÃ¡o thÃ nh cÃ´ng"
                      style={textareaStyle}
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          <section style={cardStyle}>
            <div style={sectionTitleStyle}>Chi tiáº¿t thanh toÃ¡n</div>
            <div style={summaryGridStyle}>
              <SummaryRow label="Tá»•ng táº¡m tÃ­nh" value={subtotal} />
              <SummaryRow label="Khuyáº¿n máº¡i" value={discount} accent="discount" />
              <SummaryRow label="PhÃ­ giao hÃ ng" value={shipping} />
              <SummaryRow label="TrÆ°á»›c thuáº¿" value={beforeTax} />
            </div>

            <label style={vatToggleStyle}>
              <input
                type="checkbox"
                checked={vatEnabled}
                onChange={(event) => setVatEnabled(event.target.checked)}
              />
              <span>Thuáº¿ GTGT 10%</span>
              <strong>{formatCurrency(vatAmount)}</strong>
            </label>

            <div style={summaryStrongCardStyle}>
              <SummaryLine label="CÃ²n pháº£i thu" value={amountDue} highlight />
              <SummaryLine label="KhÃ¡ch Ä‘Æ°a" value={amountReceived} />
              <SummaryLine label="Tráº£ láº¡i khÃ¡ch" value={changeAmount} positive />
            </div>

            {remainingAmount > 0 ? (
              <div style={warningStyle}>
                CÃ²n thiáº¿u {formatCurrency(remainingAmount)} Ä‘á»ƒ hoÃ n táº¥t thanh toÃ¡n.
              </div>
            ) : (
              <div style={readyStyle}>
                Sáºµn sÃ ng xÃ¡c nháº­n thanh toÃ¡n cho {order.code}.
              </div>
            )}

            <div style={sectionTitleStyle}>Má»‡nh giÃ¡ nhanh</div>
            <div style={quickAmountGridStyle}>
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setCashInput(String(amount))}
                  style={{
                    ...quickAmountButtonStyle,
                    opacity: selectedMethod === 'cash' ? 1 : 0.45,
                    cursor: selectedMethod === 'cash' ? 'pointer' : 'not-allowed',
                  }}
                  disabled={selectedMethod !== 'cash'}
                >
                  {formatter.format(amount)}
                </button>
              ))}
            </div>

            <div style={printToggleWrapStyle}>
              <label style={radioOptionStyle}>
                <input
                  type="radio"
                  checked={printReceipt}
                  onChange={() => setPrintReceipt(true)}
                />
                <span>In hÃ³a Ä‘Æ¡n</span>
              </label>
              <label style={radioOptionStyle}>
                <input
                  type="radio"
                  checked={!printReceipt}
                  onChange={() => setPrintReceipt(false)}
                />
                <span>KhÃ´ng in</span>
              </label>
            </div>
          </section>

          <section style={rightColumnStyle}>
            <div style={cardStyle}>
              <div style={sectionTitleStyle}>BÃ n phÃ­m thanh toÃ¡n</div>
              <input
                value={selectedMethod === 'cash' ? formatInputValue(cashInput) : formatInputValue(String(amountDue))}
                onChange={(event) => {
                  if (selectedMethod !== 'cash') return;
                  setCashInput(event.target.value.replace(/\D/g, ''));
                }}
                readOnly={selectedMethod !== 'cash'}
                placeholder="Nháº­p tiá»n khÃ¡ch Ä‘Æ°a"
                style={{
                  ...paymentInputStyle,
                  opacity: selectedMethod === 'cash' ? 1 : 0.72,
                }}
              />

              <div style={keypadGridStyle}>
                {['7', '8', '9', '4', '5', '6', '1', '2', '3', '000', '0', 'C'].map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKeypadInput(key)}
                      style={{
                        ...keypadButtonStyle,
                        color: key === 'C' ? '#DA291C' : '#1C1C1C',
                        opacity: selectedMethod === 'cash' ? 1 : 0.45,
                        cursor: selectedMethod === 'cash' ? 'pointer' : 'not-allowed',
                      }}
                      disabled={selectedMethod !== 'cash'}
                    >
                      {key}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div style={methodButtonsCardStyle}>
              <button type="button" onClick={onClose} style={backButtonStyle}>
                â€¹ Quay láº¡i
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setShowOtherMethods((previousValue) => !previousValue)}
                  style={{
                    ...methodActionButtonStyle,
                    background: showOtherMethods ? '#111827' : '#0F172A',
                  }}
                >
                  KhÃ¡c â–¾
                </button>

                {showOtherMethods ? (
                  <div style={dropdownMenuStyle}>
                    {otherMethods.map((method) => (
                      <button
                        key={method.value}
                        type="button"
                        onClick={() => {
                          setSelectedMethod(method.value);
                          setShowOtherMethods(false);
                        }}
                        style={{
                          ...dropdownItemStyle,
                          borderColor:
                            selectedMethod === method.value ? method.color : '#E5E7EB',
                          color:
                            selectedMethod === method.value ? method.color : '#111827',
                          background:
                            selectedMethod === method.value ? `${method.color}14` : '#FFFFFF',
                        }}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {paymentMethods
                .filter((method) => ['viettelpay', 'zalopay', 'cash'].includes(method.value))
                .map((method) => {
                  const active = selectedMethod === method.value;

                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => {
                        setSelectedMethod(method.value);
                        setShowOtherMethods(false);
                      }}
                      style={{
                        ...methodActionButtonStyle,
                        background: active ? method.color : '#1D4ED8',
                        ...(method.value === 'cash'
                          ? { background: active ? '#16A34A' : '#22C55E' }
                          : {}),
                        ...(method.value === 'zalopay'
                          ? { background: active ? '#0284C7' : '#0EA5E9' }
                          : {}),
                      }}
                    >
                      {method.label.toUpperCase()}
                    </button>
                  );
                })}
            </div>

            <button
              type="button"
              onClick={handleComplete}
              disabled={submitDisabled}
              style={{
                ...confirmButtonStyle,
                opacity: submitDisabled ? 0.55 : 1,
                cursor: submitDisabled ? 'not-allowed' : 'pointer',
              }}
            >
              XÃ¡c nháº­n thanh toÃ¡n {activeMethodMeta.label}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: 'discount';
}) {
  return (
    <div style={summaryRowStyle}>
      <span style={{ color: accent === 'discount' ? '#DA291C' : '#1C1C1C' }}>
        {label}
      </span>
      <strong style={{ color: accent === 'discount' ? '#DA291C' : '#1C1C1C' }}>
        {formatCurrency(value)}
      </strong>
    </div>
  );
}

function SummaryLine({
  label,
  value,
  highlight,
  positive,
}: {
  label: string;
  value: number;
  highlight?: boolean;
  positive?: boolean;
}) {
  return (
    <div style={summaryLineStyle}>
      <span>{label}</span>
      <strong
        style={{
          color: highlight ? '#0F172A' : positive ? '#16A34A' : '#1C1C1C',
          fontSize: highlight ? '1.5rem' : '1rem',
        }}
      >
        {formatCurrency(value)}
      </strong>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.52)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  zIndex: 120,
};

const modalStyle: React.CSSProperties = {
  width: 'min(1360px, 100%)',
  maxHeight: 'calc(100vh - 40px)',
  overflow: 'auto',
  background: '#F8FAFC',
  borderRadius: 28,
  boxShadow: '0 32px 60px rgba(15, 23, 42, 0.28)',
  padding: 20,
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 16,
  marginBottom: 18,
  paddingBottom: 14,
  borderBottom: '1px solid #E5E7EB',
};

const headerTagStyle: React.CSSProperties = {
  display: 'inline-flex',
  minHeight: 30,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: '#FFF1C7',
  color: '#9A6700',
  fontWeight: 800,
  fontSize: '0.82rem',
  marginBottom: 10,
};

const headerTitleStyle: React.CSSProperties = {
  margin: '0 0 6px',
  fontSize: '2rem',
  fontWeight: 900,
  color: '#0F172A',
};

const headerSubtitleStyle: React.CSSProperties = {
  margin: 0,
  color: '#64748B',
  lineHeight: 1.6,
};

const closeButtonStyle: React.CSSProperties = {
  width: 46,
  height: 46,
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  fontSize: '1.65rem',
  lineHeight: 1,
  color: '#0F172A',
  cursor: 'pointer',
};

const contentGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1.15fr 0.95fr 0.9fr',
  gap: 18,
  alignItems: 'start',
};

const leftColumnStyle: React.CSSProperties = {
  display: 'grid',
  gap: 18,
};

const rightColumnStyle: React.CSSProperties = {
  display: 'grid',
  gap: 18,
};

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 22,
  border: '1px solid #E5E7EB',
  padding: 18,
  boxShadow: '0 14px 30px rgba(15, 23, 42, 0.06)',
};

const leftTopMetaStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 10,
  marginBottom: 14,
};

const summaryBadgeStyle: React.CSSProperties = {
  minHeight: 34,
  padding: '0 12px',
  borderRadius: 999,
  background: '#F8FAFC',
  border: '1px solid #E5E7EB',
  display: 'inline-flex',
  alignItems: 'center',
  color: '#334155',
  fontWeight: 700,
  fontSize: '0.92rem',
};

const orderListStyle: React.CSSProperties = {
  display: 'grid',
  gap: 12,
};

const orderRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '14px 16px',
  borderRadius: 16,
  border: '1px solid #E5E7EB',
  background: '#F8FAFC',
};

const itemNameStyle: React.CSSProperties = {
  fontWeight: 800,
  color: '#0F172A',
  marginBottom: 4,
};

const itemMetaStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: '0.92rem',
};

const itemPriceStyle: React.CSSProperties = {
  color: '#DA291C',
  fontWeight: 900,
  fontSize: '1rem',
};

const sectionTitleStyle: React.CSSProperties = {
  marginBottom: 14,
  fontSize: '1.08rem',
  fontWeight: 900,
  color: '#0F172A',
};

const methodHighlightStyle: React.CSSProperties = {
  borderRadius: 18,
  border: '1px solid #E5E7EB',
  padding: 16,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  marginBottom: 16,
};

const methodNameStyle: React.CSSProperties = {
  fontWeight: 900,
  fontSize: '1.15rem',
  marginBottom: 6,
};

const methodDescriptionStyle: React.CSSProperties = {
  color: '#475569',
  lineHeight: 1.6,
};

const cashHintStyle: React.CSSProperties = {
  borderRadius: 14,
  background: '#F8FAFC',
  padding: '12px 14px',
  color: '#475569',
  lineHeight: 1.5,
  border: '1px dashed #CBD5E1',
};

const paymentStatusBoxStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  padding: '14px 16px',
  fontWeight: 700,
  color: '#0F172A',
};

const fieldLabelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: 8,
  fontSize: '0.92rem',
  fontWeight: 700,
  color: '#334155',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 50,
  borderRadius: 14,
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  padding: '0 14px',
  fontSize: '1rem',
  outline: 'none',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 110,
  borderRadius: 14,
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  padding: 14,
  fontSize: '0.98rem',
  resize: 'vertical',
  outline: 'none',
};

const summaryGridStyle: React.CSSProperties = {
  display: 'grid',
  gap: 10,
  marginBottom: 14,
};

const summaryRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  color: '#0F172A',
};

const vatToggleStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#F8FAFC',
  padding: '13px 14px',
  marginBottom: 16,
  fontWeight: 700,
  color: '#0F172A',
};

const summaryStrongCardStyle: React.CSSProperties = {
  borderRadius: 18,
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  padding: 16,
  display: 'grid',
  gap: 14,
};

const summaryLineStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 14,
  color: '#0F172A',
};

const warningStyle: React.CSSProperties = {
  marginTop: 14,
  borderRadius: 14,
  background: '#FEF2F2',
  color: '#B91C1C',
  border: '1px solid #FECACA',
  padding: '12px 14px',
  fontWeight: 700,
};

const readyStyle: React.CSSProperties = {
  marginTop: 14,
  borderRadius: 14,
  background: '#ECFDF5',
  color: '#166534',
  border: '1px solid #BBF7D0',
  padding: '12px 14px',
  fontWeight: 700,
};

const quickAmountGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 10,
  marginTop: 4,
};

const quickAmountButtonStyle: React.CSSProperties = {
  minHeight: 54,
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  color: '#2563EB',
  fontWeight: 900,
  fontSize: '1.04rem',
};

const printToggleWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 20,
  marginTop: 18,
  borderTop: '1px solid #E5E7EB',
  paddingTop: 18,
};

const radioOptionStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  color: '#0F172A',
  fontWeight: 700,
};

const paymentInputStyle: React.CSSProperties = {
  width: '100%',
  height: 56,
  borderRadius: 16,
  border: '1px solid #CBD5E1',
  background: '#F8FAFC',
  padding: '0 16px',
  fontSize: '1.4rem',
  fontWeight: 900,
  color: '#0F172A',
  marginBottom: 16,
  outline: 'none',
};

const keypadGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 10,
};

const keypadButtonStyle: React.CSSProperties = {
  minHeight: 70,
  borderRadius: 16,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  fontWeight: 900,
  fontSize: '1.55rem',
};

const methodButtonsCardStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
  gap: 10,
};

const backButtonStyle: React.CSSProperties = {
  minHeight: 52,
  borderRadius: 14,
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#2563EB',
  fontWeight: 800,
  cursor: 'pointer',
};

const methodActionButtonStyle: React.CSSProperties = {
  minHeight: 52,
  borderRadius: 14,
  border: 'none',
  color: '#FFFFFF',
  fontWeight: 900,
  cursor: 'pointer',
  padding: '0 10px',
};

const dropdownMenuStyle: React.CSSProperties = {
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 'calc(100% + 10px)',
  background: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: 16,
  boxShadow: '0 16px 30px rgba(15, 23, 42, 0.18)',
  padding: 10,
  display: 'grid',
  gap: 8,
  zIndex: 20,
};

const dropdownItemStyle: React.CSSProperties = {
  minHeight: 48,
  borderRadius: 12,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  fontWeight: 800,
  cursor: 'pointer',
};

const confirmButtonStyle: React.CSSProperties = {
  minHeight: 58,
  borderRadius: 16,
  border: 'none',
  background: 'linear-gradient(180deg, #DA291C 0%, #B91C1C 100%)',
  color: '#FFFFFF',
  fontWeight: 900,
  fontSize: '1.08rem',
  boxShadow: '0 16px 26px rgba(218, 41, 28, 0.24)',
};

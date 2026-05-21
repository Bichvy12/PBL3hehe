import { useState, type CSSProperties } from 'react';

const toggleRows = [
  {
    id: 'sound',
    title: 'Âm thanh thông báo đơn mới',
    description: 'Bật chuông khi có đơn online mới hoặc đơn chuyển trạng thái cần xử lý.',
  },
  {
    id: 'auto-print',
    title: 'Tự động in hóa đơn sau thanh toán',
    description: 'Áp dụng cho luồng thu tiền tại quầy của VNL FastFood.',
  },
  {
    id: 'compact',
    title: 'Chế độ danh sách gọn',
    description: 'Giảm khoảng trắng để nhân viên thao tác nhanh trên màn hình nhỏ.',
  },
];

export function SettingPage() {
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({
    sound: true,
    'auto-print': true,
    compact: false,
  });

  return (
    <div style={pageStyle}>
      <div style={heroStyle}>
        <div>
          <div style={eyebrowStyle}>STORE SETTINGS</div>
          <h1 style={titleStyle}>Thiết lập vận hành</h1>
          <p style={descStyle}>
            Cấu hình nhanh giao diện và thao tác vận hành nội bộ cho khu vực nhân viên của VNL FastFood.
          </p>
        </div>
      </div>

      <div style={contentGridStyle}>
        <section style={cardStyle}>
          <div style={sectionTitleStyle}>Thiết lập nhanh</div>
          <div style={{ display: 'grid', gap: 14 }}>
            {toggleRows.map((row) => {
              const enabled = enabledMap[row.id];

              return (
                <div key={row.id} style={settingRowStyle}>
                  <div>
                    <div style={{ fontWeight: 900, marginBottom: 6 }}>{row.title}</div>
                    <div style={{ color: '#667085', lineHeight: 1.6 }}>{row.description}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setEnabledMap((prev) => ({
                        ...prev,
                        [row.id]: !prev[row.id],
                      }))
                    }
                    style={{
                      width: 74,
                      height: 38,
                      borderRadius: 999,
                      border: 'none',
                      position: 'relative',
                      background: enabled ? '#DA291C' : '#D0D5DD',
                      cursor: 'pointer',
                      transition: '0.2s ease',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: 4,
                        left: enabled ? 40 : 4,
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: '#FFFFFF',
                        transition: '0.2s ease',
                        boxShadow: '0 6px 12px rgba(15, 23, 42, 0.18)',
                      }}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section style={cardStyle}>
          <div style={sectionTitleStyle}>Giao diện đang dùng</div>
          <div style={{ display: 'grid', gap: 16 }}>
            <PreviewBlock
              title="Màu chủ đạo"
              value="Đỏ • Vàng • Đen • Xám"
              iconClass="ti-palette"
            />
            <PreviewBlock
              title="Module nhân viên"
              value="POS, Đơn online, Ca làm việc, Thiết lập"
              iconClass="ti-layout-grid2"
            />
            <PreviewBlock
              title="Thanh toán tại quầy"
              value="Tiền mặt, thẻ, ví điện tử, ATM / VISA / MASTER"
              iconClass="ti-credit-card"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function PreviewBlock({ title, value, iconClass }: { title: string; value: string; iconClass: string }) {
  return (
    <div
      style={{
        borderRadius: 18,
        border: '1px solid #E5E7EB',
        padding: 18,
        background: '#F9FAFB',
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 16,
          background: '#111827',
          color: '#FFFFFF',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <i className={iconClass} />
      </div>
      <div>
        <div style={{ fontWeight: 900, marginBottom: 6 }}>{title}</div>
        <div style={{ color: '#667085', lineHeight: 1.7 }}>{value}</div>
      </div>
    </div>
  );
}

const pageStyle: CSSProperties = {
  minHeight: '100%',
  padding: 24,
};

const heroStyle: CSSProperties = {
  borderRadius: 28,
  background: '#FFFFFF',
  padding: 24,
  boxShadow: '0 18px 42px rgba(15, 23, 42, 0.06)',
  marginBottom: 18,
};

const contentGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.3fr) minmax(320px, 0.8fr)',
  gap: 18,
  alignItems: 'start',
};

const cardStyle: CSSProperties = {
  borderRadius: 28,
  background: '#FFFFFF',
  padding: 24,
  boxShadow: '0 18px 42px rgba(15, 23, 42, 0.06)',
};

const eyebrowStyle: CSSProperties = {
  display: 'inline-flex',
  minHeight: 32,
  padding: '0 14px',
  alignItems: 'center',
  borderRadius: 999,
  background: '#FFF4CC',
  color: '#9A6700',
  fontWeight: 900,
  marginBottom: 16,
};

const titleStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: '2.2rem',
  fontWeight: 900,
};

const descStyle: CSSProperties = {
  margin: 0,
  color: '#667085',
  lineHeight: 1.7,
};

const sectionTitleStyle: CSSProperties = {
  fontSize: '1.3rem',
  fontWeight: 900,
  marginBottom: 18,
};

const settingRowStyle: CSSProperties = {
  borderRadius: 18,
  border: '1px solid #E5E7EB',
  background: '#F9FAFB',
  padding: 18,
  display: 'flex',
  gap: 16,
  alignItems: 'center',
  justifyContent: 'space-between',
};

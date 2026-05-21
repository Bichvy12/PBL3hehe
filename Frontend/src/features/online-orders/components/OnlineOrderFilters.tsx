import type { OnlineOrder } from '../../../types';

type OnlineOrderStatusFilter =
  | 'all'
  | OnlineOrder['status'];

type OnlineOrdersFiltersProps = {
  activeStatus: OnlineOrderStatusFilter;
  onChangeStatus: (status: OnlineOrderStatusFilter) => void;
  searchValue: string;
  onChangeSearch: (value: string) => void;
};

const statuses: Array<{ value: OnlineOrderStatusFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'new', label: 'Mới' },
  { value: 'waiting-confirmation', label: 'Chưa xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'preparing', label: 'Đang chuẩn bị' },
  { value: 'delivering', label: 'Đang giao' },
  { value: 'completed', label: 'Hoàn tất' },
  { value: 'rejected', label: 'Từ chối' },
];

export function OnlineOrdersFilters({
  activeStatus,
  onChangeStatus,
  searchValue,
  onChangeSearch,
}: OnlineOrdersFiltersProps) {
  return (
    <section
      style={{
        background: '#FFFFFF',
        borderRadius: 22,
        boxShadow: '0 14px 30px rgba(28, 28, 28, 0.08)',
        padding: 18,
        marginBottom: 18,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 16,
        }}
      >
        {statuses.map((status) => {
          const active = status.value === activeStatus;

          return (
            <button
              key={status.value}
              type="button"
              onClick={() => onChangeStatus(status.value)}
              style={{
                minHeight: 42,
                padding: '0 14px',
                borderRadius: 999,
                border: active ? '1px solid #DA291C' : '1px solid #E5E7EB',
                background: active ? '#FFF5F2' : '#FFFFFF',
                color: active ? '#DA291C' : '#1C1C1C',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {status.label}
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 160px 160px',
          gap: 12,
        }}
      >
        <input
          value={searchValue}
          onChange={(event) => onChangeSearch(event.target.value)}
          placeholder="Tìm theo mã đơn, tên khách hoặc số điện thoại..."
          style={inputStyle}
        />

        <button type="button" style={ghostButtonStyle}>
          Ưu tiên mới nhất
        </button>

        <button type="button" style={ghostButtonStyle}>
          Đơn giao / lấy
        </button>
      </div>
    </section>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 48,
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#F9FAFB',
  padding: '0 14px',
  outline: 'none',
  fontSize: '1rem',
};

const ghostButtonStyle: React.CSSProperties = {
  width: '100%',
  height: 48,
  borderRadius: 14,
  border: '1px solid #E5E7EB',
  background: '#FFFFFF',
  color: '#1C1C1C',
  fontWeight: 700,
  cursor: 'pointer',
};
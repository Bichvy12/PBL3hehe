import { useState } from 'react';
import type { FormEvent } from 'react';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import type { OpsPromotion } from '../types';
import { formatDate, formatVnd } from '../utils';

type PromotionFormState = {
  title: string;
  code: string;
  applicableChannel: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
  startDate: string;
  endDate: string;
};

const emptyPromotionForm: PromotionFormState = {
  title: '',
  code: '',
  applicableChannel: 'all',
  description: '',
  discountType: 'percent',
  discountValue: 10,
  minSubtotal: 0,
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 30 days later
};

export function OperationsDirectorPromotionsPage() {
  const promotions = useOperationsDirectorStore((state) => state.promotions);
  const createPromotion = useOperationsDirectorStore((state) => state.createPromotion);
  const togglePromotion = useOperationsDirectorStore((state) => state.togglePromotion);

  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<PromotionFormState>(emptyPromotionForm);

  const filteredPromotions = promotions.filter((promo) => {
    const keyword = search.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      `${promo.code} ${promo.title} ${promo.description}`.toLowerCase().includes(keyword);
    const matchesChannel =
      channelFilter === 'all' || promo.applicableChannel === channelFilter;
    return matchesSearch && matchesChannel;
  });

  const resetForm = () => {
    setForm(emptyPromotionForm);
    setIsFormOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) {
      window.alert('Vui lòng nhập tên chương trình khuyến mãi.');
      return;
    }
    if (!form.code.trim()) {
      window.alert('Vui lòng nhập mã khuyến mãi (Code).');
      return;
    }
    if (form.discountValue <= 0) {
      window.alert('Giá trị giảm giá phải lớn hơn 0.');
      return;
    }
    if (form.discountType === 'percent' && form.discountValue > 100) {
      window.alert('Giảm giá phần trăm không được lớn hơn 100%.');
      return;
    }

    void (async () => {
      const success = await createPromotion(form);
      if (success) {
        resetForm();
      }
    })();
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Promotions"
        title="Quản lý chiến dịch khuyến mãi"
        action={
          <button className="sm-btn sm-btn--primary" type="button" onClick={() => setIsFormOpen(true)}>
            <i className="ti-plus" /> Tạo chương trình mới
          </button>
        }
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard
          label="Tổng chương trình"
          value={promotions.length}
          hint="Đã tạo trong hệ thống"
          icon="ti-gift"
        />
        <OperationsDirectorStatCard
          label="Đang hoạt động"
          value={promotions.filter((p) => p.isActive).length}
          hint="Đang cho phép áp dụng"
          icon="ti-check"
        />
        <OperationsDirectorStatCard
          label="Kênh Delivery (Web)"
          value={promotions.filter((p) => p.applicableChannel === 'delivery').length}
          hint="Áp dụng đặt hàng trực tuyến"
          icon="ti-world"
        />
        <OperationsDirectorStatCard
          label="Kênh POS (Quầy)"
          value={promotions.filter((p) => p.applicableChannel === 'pos').length}
          hint="Áp dụng tại cửa hàng"
          icon="ti-desktop"
        />
      </div>

      {isFormOpen ? (
        <section className="sm-drawer">
          <div className="sm-drawer__header">
            <div>
              <h2 className="sm-drawer__title">Tạo chương trình khuyến mãi mới</h2>
              <p className="sm-muted">
                Thiết lập thông tin chiến dịch. Mã khuyến mãi sẽ được tự động chuyển thành chữ hoa.
              </p>
            </div>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={resetForm}>
              Đóng
            </button>
          </div>
          <form className="sm-form-grid" onSubmit={handleSubmit}>
            <label className="sm-form-field">
              <span>Mã khuyến mãi (Code)</span>
              <input
                className="sm-input"
                placeholder="Ví dụ: VNL50, WELCOME25"
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
              />
            </label>
            <label className="sm-form-field">
              <span>Tên chương trình</span>
              <input
                className="sm-input"
                placeholder="Ví dụ: Giảm giá ngày hè"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
              />
            </label>
            <label className="sm-form-field sm-form-field--full">
              <span>Mô tả chi tiết</span>
              <input
                className="sm-input"
                placeholder="Ví dụ: Giảm 25.000đ cho đơn hàng có giá trị tối thiểu từ 120.000đ."
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </label>
            <label className="sm-form-field">
              <span>Kênh áp dụng</span>
              <select
                className="sm-select"
                value={form.applicableChannel}
                onChange={(event) => setForm({ ...form, applicableChannel: event.target.value })}
              >
                <option value="all">Tất cả kênh bán lẻ</option>
                <option value="delivery">Chỉ kênh Delivery (Web)</option>
                <option value="pos">Chỉ kênh POS (Tại quầy)</option>
              </select>
            </label>
            <label className="sm-form-field">
              <span>Hình thức giảm giá</span>
              <select
                className="sm-select"
                value={form.discountType}
                onChange={(event) =>
                  setForm({ ...form, discountType: event.target.value as 'percent' | 'fixed' })
                }
              >
                <option value="percent">Theo phần trăm (%)</option>
                <option value="fixed">Tiền mặt cố định (đ)</option>
              </select>
            </label>
            <label className="sm-form-field">
              <span>Giá trị giảm giá</span>
              <input
                className="sm-input"
                type="number"
                value={form.discountValue}
                onChange={(event) => setForm({ ...form, discountValue: Number(event.target.value) })}
              />
            </label>
            <label className="sm-form-field">
              <span>Đơn hàng tối thiểu (đ)</span>
              <input
                className="sm-input"
                type="number"
                value={form.minSubtotal}
                onChange={(event) => setForm({ ...form, minSubtotal: Number(event.target.value) })}
              />
            </label>
            <label className="sm-form-field">
              <span>Ngày bắt đầu</span>
              <input
                className="sm-input"
                type="date"
                value={form.startDate}
                onChange={(event) => setForm({ ...form, startDate: event.target.value })}
              />
            </label>
            <label className="sm-form-field">
              <span>Ngày kết thúc</span>
              <input
                className="sm-input"
                type="date"
                value={form.endDate}
                onChange={(event) => setForm({ ...form, endDate: event.target.value })}
              />
            </label>
            <div className="operations-director-form-actions">
              <button className="sm-btn sm-btn--secondary" type="button" onClick={resetForm}>
                Hủy
              </button>
              <button className="sm-btn sm-btn--primary" type="submit">
                Lưu khuyến mãi
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <OperationsDirectorSection
        title="Danh sách chương trình khuyến mãi"
      >
        <div className="sm-toolbar">
          <div className="sm-filter-row">
            <input
              className="sm-input"
              placeholder="Tìm kiếm chương trình hoặc mã..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="sm-select"
              value={channelFilter}
              onChange={(event) => setChannelFilter(event.target.value)}
            >
              <option value="all">Tất cả các kênh</option>
              <option value="all-configured">Kênh cấu hình All</option>
              <option value="delivery">Chỉ Delivery</option>
              <option value="pos">Chỉ POS</option>
            </select>
          </div>
          <button
            className="sm-btn sm-btn--secondary"
            type="button"
            onClick={() => {
              setSearch('');
              setChannelFilter('all');
            }}
          >
            Mặc định
          </button>
        </div>

        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Thông tin & Mã</th>
                <th>Mô tả</th>
                <th>Kênh bán hàng</th>
                <th>Chi tiết giảm giá</th>
                <th>Thời hạn chiến dịch</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredPromotions.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#6B7280', padding: 24 }}>
                    Không có chương trình khuyến mãi nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredPromotions.map((promo) => (
                  <tr key={promo.id}>
                    <td>
                      <span
                        style={{
                          background: '#FFF1F2',
                          color: '#E11D48',
                          padding: '3px 8px',
                          borderRadius: 6,
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          border: '1px solid #FFE4E6',
                          display: 'inline-block',
                          marginBottom: 4,
                        }}
                      >
                        {promo.code}
                      </span>
                      <div>
                        <strong>{promo.title}</strong>
                      </div>
                    </td>
                    <td>
                      <div style={{ maxWidth: 300, whiteSpace: 'normal', fontSize: '0.9rem' }}>
                        {promo.description || <span className="sm-muted">Không có mô tả</span>}
                      </div>
                    </td>
                    <td>
                      {promo.applicableChannel === 'all' && (
                        <span className="sm-muted">Tất cả kênh</span>
                      )}
                      {promo.applicableChannel === 'pos' && (
                        <span style={{ color: '#2563EB', fontWeight: 600 }}>
                          <i className="ti-desktop" /> POS (Tại quầy)
                        </span>
                      )}
                      {promo.applicableChannel === 'delivery' && (
                        <span style={{ color: '#059669', fontWeight: 600 }}>
                          <i className="ti-world" /> Delivery (Web)
                        </span>
                      )}
                    </td>
                    <td>
                      <strong>
                        {promo.discountType === 'percent'
                          ? `Giảm ${promo.discountValue}%`
                          : `Giảm ${formatVnd(promo.discountValue)}`}
                      </strong>
                      <div className="sm-muted">
                        Đơn tối thiểu: {promo.minSubtotal ? formatVnd(promo.minSubtotal) : '0đ'}
                      </div>
                    </td>
                    <td>
                      <div>Bắt đầu: {promo.startDate ? formatDate(promo.startDate) : 'N/A'}</div>
                      <div className="sm-muted">
                        Kết thúc: {promo.endDate ? formatDate(promo.endDate) : 'N/A'}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`sm-status-badge ${
                          promo.isActive ? 'sm-status-badge--success' : 'sm-status-badge--danger'
                        }`}
                      >
                        {promo.isActive ? 'Đang bật' : 'Đang tắt'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`sm-btn ${promo.isActive ? 'sm-btn--danger' : 'sm-btn--success'}`}
                        type="button"
                        onClick={() => {
                          void togglePromotion(promo.id);
                        }}
                      >
                        {promo.isActive ? 'Tắt' : 'Kích hoạt'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </OperationsDirectorSection>
    </div>
  );
}

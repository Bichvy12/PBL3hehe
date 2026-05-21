import { useMemo, useState } from 'react';
import { StoreManagerPageHeading } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import type { InventoryStatus } from '../types';
import { formatDateTime, inventoryStatusBadge, inventoryStatusLabel } from '../utils';

export function StoreManagerInventoryPage() {
  const inventory = useStoreManagerStore((state) => state.inventory);
  const importRequests = useStoreManagerStore((state) => state.importRequests);
  const createImportRequest = useStoreManagerStore((state) => state.createImportRequest);
  const reportInventoryIssue = useStoreManagerStore((state) => state.reportInventoryIssue);
  const loading = useStoreManagerStore((s) => s.loading);

  const [status, setStatus] = useState<'all' | InventoryStatus>('all');
  const [form, setForm] = useState({ ingredientName: '', quantity: 0, unit: 'kg', reason: '' });
  const [submitting, setSubmitting] = useState(false);

  const filteredInventory = useMemo(() => inventory.filter((item) => status === 'all' || item.status === status), [inventory, status]);

  const handleCreateRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.ingredientName.trim() || form.quantity <= 0 || !form.reason.trim()) {
      window.alert('Vui lòng nhập tên nguyên liệu, số lượng và lý do nhập hàng.');
      return;
    }
    setSubmitting(true);
    const ok = await createImportRequest(form);
    setSubmitting(false);
    if (ok) {
      setForm({ ingredientName: '', quantity: 0, unit: 'kg', reason: '' });
    } else {
      window.alert('Gửi yêu cầu nhập hàng thất bại. Vui lòng thử lại.');
    }
  };

  const handleReportIssue = async (itemId: string, newStatus: InventoryStatus) => {
    await reportInventoryIssue(itemId, newStatus);
  };

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Branch inventory"
        title="Quản lý tồn kho chi nhánh"
        description="Theo dõi số lượng nguyên liệu, ngưỡng cảnh báo, tạo yêu cầu nhập hàng và báo cáo thiếu hụt/hư hỏng cho chi nhánh hiện tại."
      />

      <div className="sm-grid sm-grid--two">
        <section className="sm-card">
          <div className="sm-toolbar">
            <div>
              <p className="sm-eyebrow">Ingredients</p>
              <h2 style={{ margin: 0 }}>Danh sách nguyên liệu</h2>
            </div>
            <select className="sm-select" value={status} onChange={(event) => setStatus(event.target.value as 'all' | InventoryStatus)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="safe">Ổn định</option>
              <option value="low">Sắp hết</option>
              <option value="out">Hết hàng</option>
              <option value="damaged">Hư hỏng</option>
            </select>
          </div>

          {loading.inventory ? (
            <div style={{ padding: 32, textAlign: 'center' }}>
              <span className="sm-muted">Đang tải dữ liệu tồn kho...</span>
            </div>
          ) : (
            <div className="sm-table-wrap">
              <table className="sm-table">
                <thead>
                  <tr>
                    <th>Nguyên liệu</th>
                    <th>Số lượng</th>
                    <th>Ngưỡng cảnh báo</th>
                    <th>Trạng thái</th>
                    <th>Cập nhật</th>
                    <th>Báo cáo</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInventory.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.quantity} {item.unit}</td>
                      <td>{item.warningThreshold} {item.unit}</td>
                      <td><span className={inventoryStatusBadge(item.status)}>{inventoryStatusLabel(item.status)}</span></td>
                      <td><span className="sm-muted">{formatDateTime(item.updatedAt)}</span></td>
                      <td>
                        <select className="sm-select" value={item.status} onChange={(event) => handleReportIssue(item.id, event.target.value as InventoryStatus)}>
                          <option value="safe">Ổn định</option>
                          <option value="low">Sắp hết</option>
                          <option value="out">Thiếu hụt</option>
                          <option value="damaged">Hư hỏng</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="sm-card">
          <p className="sm-eyebrow">Import request</p>
          <h2 style={{ marginTop: 0 }}>Tạo yêu cầu nhập hàng</h2>
          <form className="sm-form-grid" onSubmit={handleCreateRequest} style={{ gridTemplateColumns: '1fr' }}>
            <div className="sm-form-field">
              <label>Tên nguyên liệu</label>
              <input className="sm-input" value={form.ingredientName} onChange={(event) => setForm({ ...form, ingredientName: event.target.value })} placeholder="Ví dụ: Bánh burger" />
            </div>
            <div className="sm-form-field">
              <label>Số lượng</label>
              <input className="sm-input" type="number" value={form.quantity || ''} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
            </div>
            <div className="sm-form-field">
              <label>Đơn vị tính</label>
              <input className="sm-input" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} />
            </div>
            <div className="sm-form-field">
              <label>Lý do</label>
              <textarea className="sm-textarea" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Tồn kho dưới ngưỡng / thiếu hụt / dự báo cao điểm" />
            </div>
            <button className="sm-btn sm-btn--primary" type="submit" disabled={submitting}>
              {submitting ? 'Đang gửi...' : 'Gửi yêu cầu nhập hàng'}
            </button>
          </form>

          <div style={{ marginTop: 22 }}>
            <p className="sm-eyebrow">Pending requests</p>
            {loading.importRequests ? (
              <div style={{ padding: 16, textAlign: 'center' }}>
                <span className="sm-muted">Đang tải yêu cầu nhập hàng...</span>
              </div>
            ) : (
              <div className="sm-list">
                {importRequests.map((request) => (
                  <div className="sm-list-item" key={request.id}>
                    <p className="sm-list-item__title">{request.ingredientName} — {request.quantity} {request.unit}</p>
                    <p className="sm-list-item__meta">{request.reason}<br />{formatDateTime(request.createdAt)}</p>
                    <span className={request.status === 'pending' ? 'sm-badge sm-badge--yellow' : 'sm-badge sm-badge--green'}>{request.status === 'pending' ? 'Chờ xử lý' : request.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

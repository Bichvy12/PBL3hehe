import { useMemo, useState } from 'react';
import { StoreManagerPageHeading } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import type { InventoryStatus } from '../types';
import { formatDateTime, inventoryStatusBadge, inventoryStatusLabel } from '../utils';

export function StoreManagerInventoryPage() {
  const inventory = useStoreManagerStore((state) => state.inventory);
  const importRequests = useStoreManagerStore((state) => state.importRequests);
  const transferRequests = useStoreManagerStore((state) => state.transferRequests);
  const createImportRequest = useStoreManagerStore((state) => state.createImportRequest);
  const createImportRequestsBatch = useStoreManagerStore((state) => state.createImportRequestsBatch);
  const reportInventoryIssue = useStoreManagerStore((state) => state.reportInventoryIssue);
  const confirmImportRequestReceived = useStoreManagerStore((state) => state.confirmImportRequestReceived);
  const dispatchTransfer = useStoreManagerStore((state) => state.dispatchTransfer);
  const receiveTransfer = useStoreManagerStore((state) => state.receiveTransfer);
  const branch = useStoreManagerStore((state) => state.branch);
  const loading = useStoreManagerStore((s) => s.loading);

  const [status, setStatus] = useState<'all' | InventoryStatus>('all');
  const [form, setForm] = useState({ ingredientName: '', quantity: 0, unit: 'kg', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);

  // Quick batch requests states
  const [showQuickRequestModal, setShowQuickRequestModal] = useState(false);
  const [quickRequests, setQuickRequests] = useState<{
    ingredientId: number;
    name: string;
    unit: string;
    currentStock: number;
    warningThreshold: number;
    quantity: number;
    selected: boolean;
  }[]>([]);
  const [quickReason, setQuickReason] = useState('Bổ sung kho đầu ngày');

  const handleConfirmReceived = async (requestId: string) => {
    if (!window.confirm('Xác nhận đã nhận hàng thực tế cho yêu cầu này?')) return;
    setConfirming(requestId);
    const ok = await confirmImportRequestReceived(requestId);
    setConfirming(null);
    if (!ok) {
      window.alert('Xác nhận nhận hàng thất bại. Vui lòng thử lại.');
    }
  };

  const handleDispatchTransfer = async (id: string) => {
    if (!window.confirm('Xác nhận đã xuất hàng đi thực tế cho lịch điều phối này?')) return;
    setConfirming(id);
    const ok = await dispatchTransfer(id);
    setConfirming(null);
    if (!ok) {
      window.alert('Xác nhận xuất kho thất bại. Vui lòng thử lại.');
    }
  };

  const handleReceiveTransfer = async (id: string) => {
    if (!window.confirm('Xác nhận đã nhận hàng thực tế cho lịch điều phối này?')) return;
    setConfirming(id);
    const ok = await receiveTransfer(id);
    setConfirming(null);
    if (!ok) {
      window.alert('Xác nhận nhận hàng thất bại. Vui lòng thử lại.');
    }
  };

  const relevantTransfers = useMemo(() => {
    return transferRequests.filter(
      (t) => t.fromBranchId === branch.id || t.toBranchId === branch.id
    );
  }, [transferRequests, branch.id]);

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

  const handleOpenQuickRequest = () => {
    const missing = inventory
      .filter((item) => item.status === 'out' || item.status === 'low')
      .map((item) => {
        // Suggested amount = warningThreshold * 2, fallback to 10 if threshold <= 0
        const proposedQty = item.warningThreshold > 0 ? item.warningThreshold * 2 : 10;
        return {
          ingredientId: Number(item.id),
          name: item.name,
          unit: item.unit,
          currentStock: item.quantity,
          warningThreshold: item.warningThreshold,
          quantity: proposedQty,
          selected: true,
        };
      });

    if (missing.length === 0) {
      window.alert('Không có nguyên liệu nào bị thiếu (Hết hàng/Sắp hết) trong kho hiện tại.');
      return;
    }

    setQuickRequests(missing);
    setQuickReason('Bổ sung kho đầu ngày');
    setShowQuickRequestModal(true);
  };

  const handleSendQuickRequests = async () => {
    const activeRequests = quickRequests.filter((r) => r.selected && r.quantity > 0);
    if (activeRequests.length === 0) {
      window.alert('Vui lòng chọn ít nhất một nguyên liệu với số lượng nhập lớn hơn 0.');
      return;
    }

    setSubmitting(true);
    const payload = activeRequests.map((r) => ({
      ingredientId: r.ingredientId,
      quantity: r.quantity,
      note: quickReason.trim() || 'Bổ sung kho đầu ngày',
    }));

    const ok = await createImportRequestsBatch(payload);
    setSubmitting(false);

    if (ok) {
      window.alert(`Đã tạo thành công ${activeRequests.length} yêu cầu nhập hàng.`);
      setShowQuickRequestModal(false);
    } else {
      window.alert('Gửi yêu cầu hàng loạt thất bại. Vui lòng thử lại.');
    }
  };

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Branch inventory"
        title="Quản lý tồn kho chi nhánh"
      />

      <div className="sm-grid sm-grid--two">
        <section className="sm-card">
          <div className="sm-toolbar">
            <div>
              <p className="sm-eyebrow">Ingredients</p>
              <h2 style={{ margin: 0 }}>Danh sách nguyên liệu</h2>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className="sm-btn sm-btn--primary"
                type="button"
                onClick={handleOpenQuickRequest}
                style={{ minHeight: '38px', padding: '0 12px', fontSize: '0.88rem' }}
              >
                📦 Tạo nhanh yêu cầu nhập hàng thiếu
              </button>
              <select className="sm-select" value={status} onChange={(event) => setStatus(event.target.value as 'all' | InventoryStatus)}>
                <option value="all">Tất cả trạng thái</option>
                <option value="safe">Ổn định</option>
                <option value="low">Sắp hết</option>
                <option value="out">Hết hàng</option>
                <option value="damaged">Hư hỏng</option>
              </select>
            </div>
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
                  <div className="sm-list-item" key={request.id} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <p className="sm-list-item__title">{request.ingredientName} — {request.quantity} {request.unit}</p>
                      <p className="sm-list-item__meta">{request.reason}<br />{formatDateTime(request.createdAt)}</p>
                    </div>
                    <span className={
                      request.status === 'pending' ? 'sm-badge sm-badge--yellow'
                        : request.status === 'approved' ? 'sm-badge sm-badge--blue'
                        : request.status === 'rejected' ? 'sm-badge sm-badge--red'
                        : 'sm-badge sm-badge--green'
                    }>
                      {request.status === 'pending' ? 'Chờ xử lý'
                        : request.status === 'approved' ? 'Đã duyệt'
                        : request.status === 'rejected' ? 'Từ chối'
                        : 'Đã nhận hàng'}
                    </span>
                    {request.status === 'approved' && (
                      <button
                        className="sm-btn sm-btn--primary sm-btn--small"
                        disabled={confirming === request.id}
                        onClick={() => handleConfirmReceived(request.id)}
                      >
                        {confirming === request.id ? 'Đang xử lý...' : '📦 Xác nhận đã nhận hàng'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 22, borderTop: '1px solid #eee', paddingTop: 22 }}>
            <p className="sm-eyebrow">Inter-branch transfers</p>
            <h2 style={{ marginTop: 0 }}>Lịch điều phối liên chi nhánh</h2>
            {relevantTransfers.length === 0 ? (
              <p className="sm-muted">Không có lịch điều phối nào liên quan đến chi nhánh.</p>
            ) : (
              <div className="sm-list">
                {relevantTransfers.map((request) => {
                  const isSource = request.fromBranchId === branch.id;
                  return (
                    <div className="sm-list-item" key={request.id} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <p className="sm-list-item__title">
                          {request.ingredientName} — {request.quantity} {request.unit}
                        </p>
                        <p className="sm-list-item__meta">
                          {isSource ? `🚚 Xuất đi: ${request.toBranchName}` : `📥 Nhận từ: ${request.fromBranchName}`}
                          <br />
                          Ngày hẹn: {request.scheduledDate.slice(0, 10)}
                        </p>
                      </div>
                      <span className={
                        request.status === 'scheduled' ? 'sm-badge sm-badge--blue'
                          : request.status === 'in_transit' ? 'sm-badge sm-badge--yellow'
                          : request.status === 'completed' ? 'sm-badge sm-badge--green'
                          : 'sm-badge sm-badge--red'
                      }>
                        {request.status === 'scheduled' ? 'Đã lên lịch'
                          : request.status === 'in_transit' ? 'Đang giao'
                          : request.status === 'completed' ? 'Hoàn tất'
                          : 'Đã hủy'}
                      </span>
                      {isSource && request.status === 'scheduled' && (
                        <button
                          className="sm-btn sm-btn--primary sm-btn--small"
                          disabled={confirming === request.id}
                          onClick={() => handleDispatchTransfer(request.id)}
                        >
                          {confirming === request.id ? 'Đang xử lý...' : '🚚 Xác nhận xuất kho'}
                        </button>
                      )}
                      {!isSource && request.status === 'in_transit' && (
                        <button
                          className="sm-btn sm-btn--primary sm-btn--small"
                          disabled={confirming === request.id}
                          onClick={() => handleReceiveTransfer(request.id)}
                        >
                          {confirming === request.id ? 'Đang xử lý...' : '📥 Xác nhận nhận hàng'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Quick Batch Import Request Modal */}
      {showQuickRequestModal && (
        <div className="sm-modal-overlay">
          <div className="sm-modal">
            <div className="sm-modal__header">
              <h3 className="sm-modal__title">📦 Tạo nhanh yêu cầu nhập hàng thiếu</h3>
              <button
                className="sm-modal__close-btn"
                type="button"
                onClick={() => setShowQuickRequestModal(false)}
              >
                ×
              </button>
            </div>
            <div className="sm-modal__body">
              <p className="sm-muted" style={{ marginBottom: 16 }}>
                Hệ thống tự động phát hiện các nguyên liệu Sắp hết hoặc Hết hàng và đề xuất số lượng nhập phù hợp (bằng Ngưỡng cảnh báo × 2).
              </p>
              <div className="sm-table-wrap" style={{ maxHeight: '320px', overflowY: 'auto' }}>
                <table className="sm-table" style={{ minWidth: '100%', width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '50px', textAlign: 'center' }}>Chọn</th>
                      <th>Nguyên liệu</th>
                      <th>Hiện tại</th>
                      <th>Ngưỡng</th>
                      <th style={{ width: '160px' }}>Số lượng đề xuất</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quickRequests.map((item, idx) => (
                      <tr key={item.ingredientId}>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) => {
                              const updated = [...quickRequests];
                              updated[idx].selected = e.target.checked;
                              setQuickRequests(updated);
                            }}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          <strong>{item.name}</strong>
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          {item.currentStock} {item.unit}
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          {item.warningThreshold} {item.unit}
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <input
                              className="sm-input"
                              type="number"
                              min="0.1"
                              step="any"
                              value={item.quantity}
                              onChange={(e) => {
                                const updated = [...quickRequests];
                                updated[idx].quantity = Number(e.target.value);
                                setQuickRequests(updated);
                              }}
                              style={{ width: '90px', minHeight: '36px', padding: '0 8px' }}
                              disabled={!item.selected}
                            />
                            <span className="sm-muted">{item.unit}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="sm-form-field" style={{ marginTop: 20 }}>
                <label style={{ fontWeight: 850 }}>Lý do nhập hàng chung</label>
                <textarea
                  className="sm-textarea"
                  value={quickReason}
                  onChange={(e) => setQuickReason(e.target.value)}
                  placeholder="Ví dụ: Bổ sung kho đầu ngày, dự phòng cuối tuần..."
                  style={{ minHeight: '70px' }}
                />
              </div>
            </div>
            <div className="sm-modal__footer">
              <button
                className="sm-btn sm-btn--secondary"
                type="button"
                onClick={() => setShowQuickRequestModal(false)}
              >
                Hủy bỏ
              </button>
              <button
                className="sm-btn sm-btn--primary"
                type="button"
                onClick={handleSendQuickRequests}
                disabled={submitting}
              >
                {submitting ? 'Đang gửi...' : 'Gửi yêu cầu hàng loạt'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

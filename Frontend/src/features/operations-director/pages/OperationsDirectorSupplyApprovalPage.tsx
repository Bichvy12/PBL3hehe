import { useState } from 'react';
import type { FormEvent } from 'react';
import { getStaffSession } from '../../store-manager/session';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import { formatDate, formatDateTime, importRequestStatusBadge, importRequestStatusLabel, requestPriorityBadge, requestPriorityLabel, transferStatusBadge, transferStatusLabel } from '../utils';

export function OperationsDirectorSupplyApprovalPage() {
  const branches = useOperationsDirectorStore((state) => state.branches);
  const ingredients = useOperationsDirectorStore((state) => state.ingredients);
  const importRequests = useOperationsDirectorStore((state) => state.importRequests);
  const transferRequests = useOperationsDirectorStore((state) => state.transferRequests);
  const approveImportRequest = useOperationsDirectorStore((state) => state.approveImportRequest);
  const rejectImportRequest = useOperationsDirectorStore((state) => state.rejectImportRequest);
  const createTransferRequest = useOperationsDirectorStore((state) => state.createTransferRequest);

  const [transferForm, setTransferForm] = useState({
    fromBranchId: '',
    toBranchId: '',
    ingredientId: '',
    quantity: '',
    scheduledDate: new Date().toISOString().slice(0, 10),
  });

  const session = getStaffSession();
  const approver = session?.fullName ?? 'Giám đốc vận hành';
  const pendingRequests = importRequests.filter((request) => request.status === 'pending');
  const urgentRequests = pendingRequests.filter((request) => request.priority === 'urgent');
  const approvedToday = importRequests.filter((request) => request.status === 'approved').length;
  const scheduledTransfers = transferRequests.filter((request) => request.status === 'scheduled' || request.status === 'in_transit').length;

  const handleCreateTransfer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fromBranch = branches.find((branch) => branch.id === transferForm.fromBranchId);
    const toBranch = branches.find((branch) => branch.id === transferForm.toBranchId);
    const ingredient = ingredients.find((item) => item.id === transferForm.ingredientId);
    const quantity = Number(transferForm.quantity);

    if (!fromBranch || !toBranch || !ingredient) {
      window.alert('Vui lòng chọn chi nhánh nguồn, chi nhánh nhận và nguyên liệu.');
      return;
    }

    if (fromBranch.id === toBranch.id) {
      window.alert('Chi nhánh nguồn và chi nhánh nhận không được trùng nhau.');
      return;
    }

    if (quantity <= 0) {
      window.alert('Số lượng điều phối phải lớn hơn 0.');
      return;
    }

    const ok = await createTransferRequest({
      fromBranchId: fromBranch.id,
      fromBranchName: fromBranch.name,
      toBranchId: toBranch.id,
      toBranchName: toBranch.name,
      ingredientName: ingredient.name,
      ingredientId: ingredient.id,
      quantity,
      unit: ingredient.unit,
      scheduledDate: transferForm.scheduledDate,
    });
    if (ok) {
      setTransferForm({ fromBranchId: '', toBranchId: '', ingredientId: '', quantity: '', scheduledDate: new Date().toISOString().slice(0, 10) });
    }
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Supply approval"
        title="Phê duyệt & điều phối cung ứng"
        description="Xử lý yêu cầu nhập hàng từ chi nhánh và lập lịch điều phối nguyên liệu giữa các điểm bán."
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Chờ phê duyệt" value={pendingRequests.length} hint="Yêu cầu nhập hàng" icon="ti-clipboard" />
        <OperationsDirectorStatCard label="Ưu tiên khẩn cấp" value={urgentRequests.length} hint="Cần xử lý ngay" icon="ti-alert" />
        <OperationsDirectorStatCard label="Đã duyệt (trong dữ liệu hiện tại)" value={approvedToday} hint="Theo trạng thái approved" icon="ti-check" />
        <OperationsDirectorStatCard label="Đang lên lịch" value={scheduledTransfers} hint="Điều phối nguyên liệu" icon="ti-truck" />
        <OperationsDirectorStatCard label="Tổng yêu cầu" value={importRequests.length} hint="Toàn chuỗi" icon="ti-layout-list-thumb" />
      </div>

      <OperationsDirectorSection title="Yêu cầu nhập hàng từ chi nhánh" description="Duyệt hoặc từ chối yêu cầu dựa trên priority và lý do của cửa hàng.">
        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead><tr><th>Chi nhánh</th><th>Nguyên liệu</th><th>Lý do</th><th>Priority</th><th>Status</th><th>Ngày yêu cầu</th><th>Actions</th></tr></thead>
            <tbody>
              {importRequests.map((request) => (
                <tr key={request.id}>
                  <td><strong>{request.branchName}</strong></td>
                  <td>{request.quantity} {request.unit} {request.ingredientName}</td>
                  <td>{request.reason}</td>
                  <td><span className={requestPriorityBadge(request.priority)}>{requestPriorityLabel(request.priority)}</span></td>
                  <td><span className={importRequestStatusBadge(request.status)}>{importRequestStatusLabel(request.status)}</span><div className="sm-muted">{request.approvedBy ?? '—'}</div></td>
                  <td>{formatDateTime(request.requestedAt)}</td>
                  <td>
                    <div className="sm-filter-row">
                      <button className="sm-btn sm-btn--primary" type="button" disabled={request.status !== 'pending'} onClick={() => { void approveImportRequest(request.id, approver); }}>Duyệt</button>
                      <button className="sm-btn sm-btn--danger" type="button" disabled={request.status !== 'pending'} onClick={() => { void rejectImportRequest(request.id, approver); }}>Từ chối</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </OperationsDirectorSection>

      <div className="sm-grid sm-grid--two">
        <OperationsDirectorSection title="Tạo lịch điều phối nguyên liệu" description="Chọn chi nhánh nguồn, chi nhánh nhận, nguyên liệu và ngày điều phối.">
          <form className="sm-form-grid" onSubmit={handleCreateTransfer}>
            <label className="sm-form-field"><span>Chi nhánh nguồn</span><select className="sm-select" value={transferForm.fromBranchId} onChange={(event) => setTransferForm({ ...transferForm, fromBranchId: event.target.value })}><option value="">Chọn nguồn</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
            <label className="sm-form-field"><span>Chi nhánh nhận</span><select className="sm-select" value={transferForm.toBranchId} onChange={(event) => setTransferForm({ ...transferForm, toBranchId: event.target.value })}><option value="">Chọn nơi nhận</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
            <label className="sm-form-field"><span>Nguyên liệu</span><select className="sm-select" value={transferForm.ingredientId} onChange={(event) => setTransferForm({ ...transferForm, ingredientId: event.target.value })}><option value="">Chọn nguyên liệu</option>{ingredients.map((ingredient) => <option key={ingredient.id} value={ingredient.id}>{ingredient.name} ({ingredient.unit})</option>)}</select></label>
            <label className="sm-form-field"><span>Số lượng</span><input className="sm-input" type="number" min="1" value={transferForm.quantity} onChange={(event) => setTransferForm({ ...transferForm, quantity: event.target.value })} /></label>
            <label className="sm-form-field"><span>Ngày điều phối</span><input className="sm-input" type="date" value={transferForm.scheduledDate} onChange={(event) => setTransferForm({ ...transferForm, scheduledDate: event.target.value })} /></label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--primary" type="submit">Tạo lịch điều phối</button></div>
          </form>
        </OperationsDirectorSection>

        <OperationsDirectorSection title="Lịch điều phối" description="Danh sách lịch chuyển nguyên liệu giữa các chi nhánh.">
          <div className="sm-list">
            {transferRequests.map((request) => (
              <article className="sm-list-item" key={request.id}>
                <div className="sm-toolbar" style={{ marginBottom: 0 }}>
                  <div>
                    <p className="sm-list-item__title">{request.ingredientName} • {request.quantity} {request.unit}</p>
                    <p className="sm-list-item__meta">{request.fromBranchName} → {request.toBranchName}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={transferStatusBadge(request.status)}>{transferStatusLabel(request.status)}</span>
                    <p className="sm-list-item__meta">{formatDate(request.scheduledDate)}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </OperationsDirectorSection>
      </div>
    </div>
  );
}

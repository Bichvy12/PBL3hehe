import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import type { BranchStatus, OperationsBranch } from '../types';
import { branchStatusBadge, branchStatusLabel, formatDate, formatVnd } from '../utils';

type BranchFormState = {
  id?: string;
  code: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  openingDate: string;
  status: BranchStatus;
  managerId: string;
};

const emptyBranchForm: BranchFormState = {
  code: '',
  name: '',
  address: '',
  city: 'Đà Nẵng',
  phone: '',
  openingDate: new Date().toISOString().slice(0, 10),
  status: 'active',
  managerId: '',
};

export function OperationsDirectorBranchesPage() {
  const branches = useOperationsDirectorStore((state) => state.branches);
  const managers = useOperationsDirectorStore((state) => state.managers);
  const addBranch = useOperationsDirectorStore((state) => state.addBranch);
  const updateBranch = useOperationsDirectorStore((state) => state.updateBranch);
  const toggleBranchStatus = useOperationsDirectorStore((state) => state.toggleBranchStatus);
  const assignBranchManager = useOperationsDirectorStore((state) => state.assignBranchManager);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BranchStatus>('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<BranchFormState>(emptyBranchForm);

  const cities = useMemo(() => Array.from(new Set(branches.map((branch) => branch.city))), [branches]);
  const filteredBranches = branches.filter((branch) => {
    const keyword = search.trim().toLowerCase();
    const matchesSearch = !keyword || `${branch.code} ${branch.name}`.toLowerCase().includes(keyword);
    const matchesStatus = statusFilter === 'all' || branch.status === statusFilter;
    const matchesCity = cityFilter === 'all' || branch.city === cityFilter;
    return matchesSearch && matchesStatus && matchesCity;
  });

  const missingManager = branches.filter((branch) => !branch.managerId).length;

  const handleEdit = (branch: OperationsBranch) => {
    setForm({
      id: branch.id,
      code: branch.code,
      name: branch.name,
      address: branch.address,
      city: branch.city,
      phone: branch.phone,
      openingDate: branch.openingDate,
      status: branch.status,
      managerId: branch.managerId ?? '',
    });
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setForm(emptyBranchForm);
    setIsFormOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.code.trim() || !form.address.trim()) {
      window.alert('Vui lòng nhập mã, tên và địa chỉ chi nhánh.');
      return;
    }

    const manager = managers.find((item) => item.id === form.managerId);
    const payload = {
      code: form.code.trim(),
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      phone: form.phone.trim(),
      openingDate: form.openingDate,
      status: form.status,
      managerId: manager?.phone ?? manager?.id,
      managerName: manager?.fullName,
    };

    void (async () => {
      if (form.id) {
        await updateBranch(form.id, payload);
      } else {
        await addBranch(payload);
      }
      resetForm();
    })();
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Chain system"
        title="Quản lý hệ thống chuỗi"
        description="Quản lý danh sách chi nhánh toàn chuỗi, trạng thái hoạt động và người phụ trách chi nhánh."
        action={<button className="sm-btn sm-btn--primary" type="button" onClick={() => setIsFormOpen(true)}><i className="ti-plus" />Thêm chi nhánh</button>}
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Tổng chi nhánh" value={branches.length} hint="Toàn hệ thống" icon="ti-map-alt" />
        <OperationsDirectorStatCard label="Đang hoạt động" value={branches.filter((item) => item.status === 'active').length} hint="Có phát sinh đơn" icon="ti-check" />
        <OperationsDirectorStatCard label="Tạm ngưng" value={branches.filter((item) => item.status === 'paused').length} hint="Cần theo dõi" icon="ti-control-pause" />
        <OperationsDirectorStatCard label="Chưa có quản lý" value={missingManager} hint="Cần gán phụ trách" icon="ti-user" />
        <OperationsDirectorStatCard label="Doanh thu hôm nay" value={formatVnd(branches.reduce((sum, branch) => sum + branch.revenueToday, 0))} hint="Tổng toàn chuỗi" icon="ti-wallet" />
      </div>

      {isFormOpen ? (
        <section className="sm-drawer">
          <div className="sm-drawer__header">
            <div>
              <h2 className="sm-drawer__title">{form.id ? 'Cập nhật chi nhánh' : 'Thêm chi nhánh mới'}</h2>
              <p className="sm-muted">Mã chi nhánh dùng làm <strong>BranchID</strong> trên máy chủ (phải duy nhất). Quản lý được gán theo <strong>số điện thoại</strong> tài khoản.</p>
            </div>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={resetForm}>Đóng</button>
          </div>
          <form className="sm-form-grid" onSubmit={handleSubmit}>
            <label className="sm-form-field"><span>Mã chi nhánh</span><input className="sm-input" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label>
            <label className="sm-form-field"><span>Tên chi nhánh</span><input className="sm-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label className="sm-form-field sm-form-field--full"><span>Địa chỉ</span><input className="sm-input" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
            <label className="sm-form-field"><span>Thành phố</span><input className="sm-input" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></label>
            <label className="sm-form-field"><span>Số điện thoại</span><input className="sm-input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
            <label className="sm-form-field"><span>Ngày mở cửa</span><input className="sm-input" type="date" value={form.openingDate} onChange={(event) => setForm({ ...form, openingDate: event.target.value })} /></label>
            <label className="sm-form-field"><span>Trạng thái</span><select className="sm-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as BranchStatus })}><option value="active">Đang hoạt động</option><option value="paused">Tạm ngưng</option><option value="closed">Đã đóng</option></select></label>
            <label className="sm-form-field sm-form-field--full"><span>Quản lý chi nhánh</span><select className="sm-select" value={form.managerId} onChange={(event) => setForm({ ...form, managerId: event.target.value })}><option value="">Chưa gán</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.fullName} • {manager.phone}{manager.email ? ` • ${manager.email}` : ''}</option>)}</select></label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--secondary" type="button" onClick={resetForm}>Hủy</button><button className="sm-btn sm-btn--primary" type="submit">Lưu chi nhánh</button></div>
          </form>
        </section>
      ) : null}

      <OperationsDirectorSection title="Danh sách chi nhánh" description="Lọc theo trạng thái, thành phố hoặc tìm nhanh theo mã/tên chi nhánh.">
        <div className="sm-toolbar">
          <div className="sm-filter-row">
            <input className="sm-input" placeholder="Tìm tên/mã chi nhánh" value={search} onChange={(event) => setSearch(event.target.value)} />
            <select className="sm-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | BranchStatus)}><option value="all">Tất cả trạng thái</option><option value="active">Đang hoạt động</option><option value="paused">Tạm ngưng</option><option value="closed">Đã đóng</option></select>
            <select className="sm-select" value={cityFilter} onChange={(event) => setCityFilter(event.target.value)}><option value="all">Tất cả thành phố</option>{cities.map((city) => <option key={city} value={city}>{city}</option>)}</select>
          </div>
          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => { setSearch(''); setStatusFilter('all'); setCityFilter('all'); }}>Đặt lại</button>
        </div>

        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead><tr><th>Chi nhánh</th><th>Thành phố</th><th>Quản lý</th><th>Hiệu suất hôm nay</th><th>Ngày mở</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              {filteredBranches.map((branch) => (
                <tr key={branch.id}>
                  <td><strong>{branch.name}</strong><div className="sm-muted">{branch.code} • {branch.address}</div></td>
                  <td>{branch.city}<div className="sm-muted">{branch.phone}</div></td>
                  <td>
                    <select className="sm-select" value={branch.managerId ?? ''} onChange={(event) => { void assignBranchManager(branch.id, event.target.value); }}>
                      <option value="">Chưa gán</option>
                      {managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.fullName}</option>)}
                    </select>
                  </td>
                  <td><strong>{formatVnd(branch.revenueToday)}</strong><div className="sm-muted">{branch.orderToday} đơn • {branch.staffCount} nhân sự</div></td>
                  <td>{formatDate(branch.openingDate)}</td>
                  <td><span className={branchStatusBadge(branch.status)}>{branchStatusLabel(branch.status)}</span></td>
                  <td><div className="sm-filter-row"><button className="sm-btn sm-btn--secondary" type="button" onClick={() => handleEdit(branch)}>Sửa</button><button className="sm-btn sm-btn--warning" type="button" onClick={() => { void toggleBranchStatus(branch.id); }}>{branch.status === 'active' ? 'Tạm ngưng' : 'Kích hoạt'}</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </OperationsDirectorSection>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { StoreManagerPageHeading } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import { getStaffSession } from '../session';
import type { BranchEmployee } from '../types';
import { employeeStatusBadge, employeeStatusLabel, formatDate } from '../utils';
import { storeManagerApi } from '../api/storeManagerApi';

const emptyEmployee: Omit<BranchEmployee, 'id' | 'branchId' | 'status'> = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  dateOfBirth: '',
  citizenId: '',
  gender: 'Nam',
  username: '',
  password: '',
  role: 'Thu ngân',
};

export function StoreManagerEmployeesPage() {
  const employees = useStoreManagerStore((state) => state.employees);
  const addEmployee = useStoreManagerStore((state) => state.addEmployee);
  const updateEmployee = useStoreManagerStore((state) => state.updateEmployee);
  const toggleEmployeeLock = useStoreManagerStore((state) => state.toggleEmployeeLock);
  const loading = useStoreManagerStore((state) => state.loading);

  const session = getStaffSession();
  const isOpsDirector = session?.role === 'OPERATIONS_DIRECTOR';

  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyEmployee);
  const [submitting, setSubmitting] = useState(false);
  const isDrawerOpen = editingId !== null;

  const filteredEmployees = useMemo(() => employees.filter((employee) => {
    const matchesKeyword = [employee.fullName, employee.phone, employee.email, employee.username, employee.role]
      .join(' ')
      .toLowerCase()
      .includes(keyword.toLowerCase());
    const matchesStatus = status === 'all' || employee.status === status;
    return matchesKeyword && matchesStatus;
  }), [employees, keyword, status]);

  const openCreate = () => {
    setEditingId('new');
    setForm(emptyEmployee);
  };

  const openEdit = (employee: BranchEmployee) => {
    setEditingId(employee.id);
    const { id: _id, branchId: _branchId, status: _status, ...editable } = employee;
    setForm(editable);
  };

  const closeDrawer = () => {
    setEditingId(null);
    setForm(emptyEmployee);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.dateOfBirth.trim()) {
      window.alert('Vui lòng nhập đầy đủ họ tên, số điện thoại và ngày sinh.');
      return;
    }

    const cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      window.alert('Số điện thoại phải chứa đúng 10 chữ số.');
      return;
    }

    const cleanCccd = form.citizenId.replace(/\D/g, '');
    if (cleanCccd.length !== 12) {
      window.alert('Số CCCD phải chứa đúng 12 chữ số.');
      return;
    }

    setSubmitting(true);
    try {
      let success = false;
      if (editingId === 'new') {
        const createAccountNow = window.confirm('Bạn có muốn tạo tài khoản cho nhân viên này không?');
        success = await addEmployee(form, createAccountNow);
      } else if (editingId) {
        success = await updateEmployee(editingId, form);
        if (success) {
          const currentEmployee = employees.find((e) => e.id === editingId);
          const alreadyHasAccount = currentEmployee ? !!currentEmployee.username : false;
          if (!alreadyHasAccount) {
            const createAccountNow = window.confirm('Nhân viên này chưa có tài khoản. Bạn có muốn tạo tài khoản cho nhân viên này không?');
            if (createAccountNow) {
              try {
                const grantRes = await storeManagerApi.createAccount(form.phone);
                if (grantRes.data?.message) {
                  window.alert(grantRes.data.message);
                }
              } catch (err: any) {
                const msg = err.response?.data?.message || 'Có lỗi xảy ra khi tạo tài khoản.';
                window.alert(msg);
              }
            }
          }
        }
      }

      if (success) {
        closeDrawer();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Branch workforce"
        title="Quản lý nhân sự chi nhánh"
        action={<button className="sm-btn sm-btn--primary" type="button" onClick={openCreate}><i className="ti-plus" />Thêm nhân viên</button>}
      />

      {isDrawerOpen && (
        <section className="sm-drawer">
          <div className="sm-drawer__header">
            <div>
              <p className="sm-eyebrow">Employee form</p>
              <h2 className="sm-drawer__title">{editingId === 'new' ? 'Thêm nhân viên mới' : 'Cập nhật nhân viên'}</h2>
            </div>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={closeDrawer}>Đóng</button>
          </div>

          <form className="sm-form-grid" onSubmit={handleSubmit}>
            <Field label="Họ và tên"><input className="sm-input" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></Field>
            <Field label="Số điện thoại"><input className="sm-input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
            <Field label="Gmail"><input className="sm-input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
            <Field label="Địa chỉ"><input className="sm-input" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></Field>
            <Field label="Ngày sinh"><input className="sm-input" type="date" value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} /></Field>
            <Field label="CCCD"><input className="sm-input" value={form.citizenId} onChange={(event) => setForm({ ...form, citizenId: event.target.value })} /></Field>
            <Field label="Giới tính">
              <select className="sm-select" value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value as BranchEmployee['gender'] })}>
                <option>Nam</option>
                <option>Nữ</option>
                <option>Khác</option>
              </select>
            </Field>
            <Field label="Vai trò nhân viên">
              <select className="sm-select" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as BranchEmployee['role'] })}>
                {isOpsDirector && <option value="Quản lý">Quản lý chi nhánh</option>}
                <option>Thu ngân</option>
                <option>Bếp</option>
                <option>Phục vụ</option>
                <option>Giao hàng</option>
              </select>
            </Field>
            <div className="sm-form-field sm-form-field--full">
              <button className="sm-btn sm-btn--primary" type="submit" disabled={submitting}>{submitting ? 'Đang lưu...' : 'Lưu thông tin nhân viên'}</button>
            </div>
          </form>
        </section>
      )}

      <section className="sm-card">
        <div className="sm-toolbar">
          <div className="sm-filter-row">
            <input className="sm-input" placeholder="Tìm tên, SĐT, username..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            <select className="sm-select" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đã khóa</option>
            </select>
          </div>
          <span className="sm-badge sm-badge--gray">{filteredEmployees.length} nhân viên</span>
        </div>

        {loading.employees ? (
          <p className="sm-muted" style={{ padding: 16 }}>Đang tải...</p>
        ) : (
          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Nhân viên</th>
                  <th>Liên hệ</th>
                  <th>Thông tin cá nhân</th>
                  <th>Tài khoản</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td><strong>{employee.fullName}</strong><br /><span className="sm-muted">{employee.role}</span></td>
                    <td>{employee.phone}<br /><span className="sm-muted">{employee.email}</span><br /><span className="sm-muted">{employee.address}</span></td>
                    <td>{employee.gender}<br /><span className="sm-muted">Sinh: {formatDate(employee.dateOfBirth)}</span><br /><span className="sm-muted">CCCD: {employee.citizenId}</span></td>
                    <td>
                      {employee.username ? (
                        <>
                          <strong>{employee.username}</strong>
                          <br />
                          <span className="sm-muted">Mật khẩu đã cấu hình</span>
                        </>
                      ) : (
                        <span className="sm-muted">Chưa cấp tài khoản</span>
                      )}
                    </td>
                    <td><span className={employeeStatusBadge(employee.status)}>{employeeStatusLabel(employee.status)}</span></td>
                    <td>
                      <div className="sm-filter-row">
                        <button className="sm-btn sm-btn--secondary" type="button" onClick={() => openEdit(employee)}>Sửa</button>
                        <button className={employee.status === 'active' ? 'sm-btn sm-btn--danger' : 'sm-btn sm-btn--warning'} type="button" onClick={() => toggleEmployeeLock(employee.id)}>
                          {employee.status === 'active' ? 'Khóa' : 'Mở khóa'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="sm-form-field">
      <label>{label}</label>
      {children}
    </div>
  );
}

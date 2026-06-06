import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStaffSession, saveStaffSession } from '../../store-manager/session';
import { formatStaffRole, useStaffAuthStore } from '../store/staffAuthStore';
import '../../store-manager/store-manager.css';

export function StaffProfilePage() {
  const navigate = useNavigate();
  const session = getStaffSession();
  const updateStaffAccountProfile = useStaffAuthStore((state) => state.updateStaffAccountProfile);

  if (!session) {
    return (
      <div className="sm-access-denied">
        <section className="sm-access-denied__card">
          <div className="sm-stat-card__icon" style={{ margin: '0 auto 16px' }}><i className="ti-lock" /></div>
          <p className="sm-eyebrow">Account required</p>
          <h1 className="sm-title">Bạn cần đăng nhập lại</h1>
          <p className="sm-description">Không tìm thấy phiên đăng nhập nội bộ để mở trang thông tin cá nhân.</p>
          <button className="sm-btn sm-btn--primary" type="button" onClick={() => navigate('/staff/login')}>Đăng nhập lại</button>
        </section>
      </div>
    );
  }

  const [form, setForm] = useState({
    fullName: session.fullName,
    email: session.email ?? '',
    phone: session.phone ?? '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');

    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setMessageType('error');
      setMessage('Vui lòng nhập đầy đủ họ tên, email và số điện thoại.');
      return;
    }

    if (form.newPassword || form.confirmPassword || form.currentPassword) {
      if (form.newPassword !== form.confirmPassword) {
        setMessageType('error');
        setMessage('Mật khẩu mới và xác nhận mật khẩu chưa khớp.');
        return;
      }
    }

    const result = await updateStaffAccountProfile(session.accountId ?? '', {
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      currentPassword: form.currentPassword,
      newPassword: form.newPassword,
    });

    setMessageType(result.ok ? 'success' : 'error');
    setMessage(result.message);

    if (result.ok && result.account) {
      saveStaffSession({
        ...session,
        accountId: result.account.id,
        username: result.account.username,
        fullName: result.account.fullName,
        email: result.account.email,
        phone: result.account.phone,
        title: result.account.title,
        branchId: result.account.branchId,
        branchName: result.account.branchName,
      });
      setForm((current) => ({ ...current, currentPassword: '', newPassword: '', confirmPassword: '' }));
    }
  };

  return (
    <div className="sm-grid" style={{ padding: session.role === 'STAFF' || session.role === 'CASHIER' ? 24 : 0 }}>
      <div className="sm-page-heading">
        <div>
          <p className="sm-eyebrow">My account</p>
          <h1 className="sm-title">Quản lý thông tin cá nhân</h1>
        </div>
      </div>

      <section className="sm-card">
        <div className="sm-toolbar">
          <div>
            <p className="sm-eyebrow">Account scope</p>
            <h2 style={{ margin: 0 }}>{session.fullName}</h2>
            <p className="sm-muted" style={{ margin: '6px 0 0' }}>{formatStaffRole(session.role as any)} • {session.branchName}</p>
          </div>
          <span className="sm-badge sm-badge--green">{session.username}</span>
        </div>

        <form className="sm-form-grid" onSubmit={handleSubmit}>
          <Field label="Họ và tên"><input className="sm-input" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></Field>
          <Field label="Email"><input className="sm-input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
          <Field label="Số điện thoại"><input className="sm-input" value={form.phone} disabled /></Field>
          <Field label="Vai trò"><input className="sm-input" value={formatStaffRole(session.role as any)} disabled /></Field>
          <Field label="Chi nhánh"><input className="sm-input" value={session.branchName} disabled /></Field>
          <Field label="Username"><input className="sm-input" value={session.username ?? ''} disabled /></Field>
          <Field label="Mật khẩu hiện tại"><input className="sm-input" type="password" value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} placeholder="Nhập nếu muốn đổi mật khẩu" /></Field>
          <Field label="Mật khẩu mới"><input className="sm-input" type="password" value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} placeholder="Tối thiểu 6 ký tự" /></Field>
          <Field label="Xác nhận mật khẩu mới"><input className="sm-input" type="password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} placeholder="Nhập lại mật khẩu mới" /></Field>

          <div className="sm-form-field sm-form-field--full">
            {message ? <p className={messageType === 'success' ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--red'} style={{ width: 'fit-content' }}>{message}</p> : null}
            <button className="sm-btn sm-btn--primary" type="submit">Lưu thông tin cá nhân</button>
          </div>
        </form>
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

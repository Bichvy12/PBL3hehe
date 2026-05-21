import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveStaffSession } from '../../store-manager/session';
import type { StoreManagerRole } from '../../store-manager/types';
import { useStaffAuthStore } from '../store/staffAuthStore';
import './staff-login-page.css';

const roleDefaults: Record<StoreManagerRole, string> = {
  STAFF: 'khang.cashier',
  CASHIER: 'khang.cashier',
  STORE_MANAGER: 'manager.haichau',
  STORE_ADMIN: 'manager.haichau',
  MANAGER: 'operations.director',
  OPERATIONS_DIRECTOR: 'operations.director',
};

type ForgotPasswordRole = Extract<StoreManagerRole, 'STAFF' | 'STORE_MANAGER'>;

function toForgotPasswordRole(currentRole: StoreManagerRole): ForgotPasswordRole {
  if (currentRole === 'STAFF' || currentRole === 'CASHIER') {
    return 'STAFF';
  }

  return 'STORE_MANAGER';
}

export function StaffLoginPage() {
  const navigate = useNavigate();
  const signInStaff = useStaffAuthStore((state) => state.signInStaff);
  const requestPasswordReset = useStaffAuthStore((state) => state.requestPasswordReset);

  const [identity, setIdentity] = useState('manager.haichau');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState<StoreManagerRole>('STORE_MANAGER');
  const [loginError, setLoginError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotIdentity, setForgotIdentity] = useState('manager.haichau');
  const [forgotRole, setForgotRole] = useState<ForgotPasswordRole>('STORE_MANAGER');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotStatus, setForgotStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleRoleChange = (nextRole: StoreManagerRole) => {
    setRole(nextRole);
    setIdentity(roleDefaults[nextRole] ?? '');
    setLoginError('');
  };

  const openForgotDialog = () => {
    const nextForgotRole = toForgotPasswordRole(role);

    const canUseCurrentIdentity =
      nextForgotRole === 'STAFF'
        ? role === 'STAFF' || role === 'CASHIER'
        : role === 'STORE_MANAGER' || role === 'STORE_ADMIN';

    setForgotIdentity(
      canUseCurrentIdentity
        ? identity || roleDefaults[nextForgotRole] || ''
        : roleDefaults[nextForgotRole] || '',
    );

    setForgotRole(nextForgotRole);
    setForgotMessage('');
    setForgotStatus('idle');
    setForgotOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!identity.trim() || !password.trim()) {
      setLoginError('Vui lòng nhập username/email và mật khẩu.');
      return;
    }

    const result = await signInStaff(identity, password, role);
    if (!result.ok || !result.account) {
      setLoginError(result.message);
      return;
    }

    const { account } = result;
    saveStaffSession({
      accountId: account.id,
      username: account.username,
      fullName: account.fullName,
      role: account.role,
      branchId: account.branchId,
      branchName: account.branchName,
      email: account.email,
      phone: account.phone,
      title: account.title,
    });

    if (account.role === 'OPERATIONS_DIRECTOR') {
      navigate('/staff/operations/dashboard');
      return;
    }

    if (account.role === 'STORE_MANAGER') {
      navigate('/staff/manager/dashboard');
      return;
    }

    navigate('/staff/pos');
  };

  const handleForgotSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!forgotIdentity.trim()) {
      setForgotStatus('error');
      setForgotMessage('Vui lòng nhập username/email cần cấp lại mật khẩu.');
      return;
    }

    const result = requestPasswordReset(forgotIdentity, forgotRole);
    setForgotStatus(result.ok ? 'success' : 'error');
    setForgotMessage(result.message);
  };

  return (
    <div className="staff-login-page">
      <div className="staff-login-page__shell">
        <div className="staff-login-page__card">
          <section className="staff-login-page__visual">
            <div className="staff-login-page__image-frame">
              <img src="/images/auth/staff-login.jpg" alt="VNL FastFood internal portal" />
              <div className="staff-login-page__image-overlay" />
            </div>

            <div className="staff-login-page__visual-content">
              <div className="staff-login-page__badge">INTERNAL PORTAL</div>
              <h1 className="staff-login-page__brand">VNLFastFood</h1>
              <p className="staff-login-page__visual-copy">
                Hệ thống quản lý vận hành dành cho Nhân viên POS, Quản lý chi nhánh và Giám đốc vận hành của VNL FastFood.
              </p>
              <div className="staff-login-page__demo-box">
                <strong>Tài khoản demo</strong>
                <span>POS: khang.cashier / 123456</span>
                <span>Quản lý: manager.haichau / 123456</span>
                <span>Giám đốc: operations.director / 123456</span>
              </div>
              <div className="staff-login-page__visual-dots">
                <span />
                <span />
              </div>
            </div>
          </section>

          <section className="staff-login-page__form-side">
            <div className="staff-login-page__form-wrap">
              <h2 className="staff-login-page__title">Đăng nhập</h2>
              <p className="staff-login-page__subtitle">Vui lòng nhập thông tin tài khoản nội bộ của bạn</p>

              <form className="staff-login-page__form" onSubmit={handleSubmit}>
                <div className="staff-login-page__field">
                  <label className="staff-login-page__label" htmlFor="staff-identity">
                    Username / Email
                  </label>
                  <div className="staff-login-page__input-wrap">
                    <input
                      id="staff-identity"
                      className="staff-login-page__input"
                      type="text"
                      placeholder="Nhập username hoặc email"
                      value={identity}
                      onChange={(event) => {
                        setIdentity(event.target.value);
                        setLoginError('');
                      }}
                    />
                    <span className="staff-login-page__input-icon">👤</span>
                  </div>
                </div>

                <div className="staff-login-page__field">
                  <div className="staff-login-page__field-row">
                    <label className="staff-login-page__label" htmlFor="staff-password">
                      Mật khẩu
                    </label>
                  </div>
                  <div className="staff-login-page__input-wrap">
                    <input
                      id="staff-password"
                      className="staff-login-page__input"
                      type="password"
                      placeholder="Nhập mật khẩu"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setLoginError('');
                      }}
                    />
                    <span className="staff-login-page__input-icon">👁️</span>
                  </div>
                </div>

                <div className="staff-login-page__field">
                  <div className="staff-login-page__field-row">
                    <label className="staff-login-page__label" htmlFor="staff-role">
                      Vai trò đăng nhập
                    </label>
                    <button type="button" className="staff-login-page__forgot" onClick={openForgotDialog}>
                      Quên mật khẩu?
                    </button>
                  </div>
                  <div className="staff-login-page__input-wrap">
                    <select
                      id="staff-role"
                      className="staff-login-page__input"
                      value={role}
                      onChange={(event) => handleRoleChange(event.target.value as StoreManagerRole)}
                    >
                      <option value="STAFF">Nhân viên POS</option>
                      <option value="STORE_MANAGER">Quản lý chi nhánh</option>
                      <option value="OPERATIONS_DIRECTOR">Giám đốc vận hành</option>
                    </select>
                    <span className="staff-login-page__input-icon">🏪</span>
                  </div>
                </div>

                {loginError ? <p className="staff-login-page__error">{loginError}</p> : null}

                <button className="staff-login-page__submit" type="submit">
                  <span className="staff-login-page__submit-text">
                    Đăng nhập<span>→</span>
                  </span>
                </button>
              </form>

              <div className="staff-login-page__copyright">© 2024 VNL FASTFOOD CULINARY MOMENTUM</div>
            </div>
          </section>
        </div>
      </div>

      {forgotOpen ? (
        <div className="staff-login-reset-modal" role="dialog" aria-modal="true" aria-labelledby="staff-reset-title">
          <div className="staff-login-reset-modal__backdrop" onClick={() => setForgotOpen(false)} />
          <form className="staff-login-reset-modal__panel" onSubmit={handleForgotSubmit}>
            <div className="staff-login-reset-modal__header">
              <div>
                <p className="staff-login-reset-modal__eyebrow">Password support</p>
                <h3 id="staff-reset-title">Yêu cầu cấp lại mật khẩu</h3>
              </div>
              <button
                type="button"
                className="staff-login-reset-modal__close"
                onClick={() => setForgotOpen(false)}
                aria-label="Đóng"
              >
                ×
              </button>
            </div>

            <p className="staff-login-reset-modal__text">
              Nhân viên POS sẽ gửi thông báo về đúng quản lý chi nhánh. Quản lý chi nhánh sẽ gửi thông báo về giám đốc vận hành để cấp lại mật khẩu.
            </p>

            <label className="staff-login-page__field">
              <span className="staff-login-page__label">Username / Email</span>
              <input
                className="staff-login-page__input"
                value={forgotIdentity}
                onChange={(event) => {
                  setForgotIdentity(event.target.value);
                  setForgotMessage('');
                  setForgotStatus('idle');
                }}
                placeholder="VD: khang.cashier"
              />
            </label>

            <label className="staff-login-page__field">
              <span className="staff-login-page__label">Vai trò của tài khoản</span>
              <select
                className="staff-login-page__input"
                value={forgotRole}
                onChange={(event) => {
                  const nextRole = event.target.value as ForgotPasswordRole;

                  setForgotRole(nextRole);
                  setForgotIdentity(roleDefaults[nextRole] || '');
                  setForgotMessage('');
                  setForgotStatus('idle');
                }}
              >
                <option value="STAFF">Nhân viên POS</option>
                <option value="STORE_MANAGER">Quản lý chi nhánh</option>
              </select>
            </label>

            {forgotMessage ? (
              <p className={`staff-login-reset-modal__message staff-login-reset-modal__message--${forgotStatus}`}>
                {forgotMessage}
              </p>
            ) : null}

            <div className="staff-login-reset-modal__actions">
              <button type="button" className="staff-login-reset-modal__secondary" onClick={() => setForgotOpen(false)}>
                Đóng
              </button>
              <button type="submit" className="staff-login-reset-modal__primary">
                Gửi yêu cầu
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
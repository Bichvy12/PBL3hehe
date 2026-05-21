import { useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearStaffSession, getStaffSession, isOperationsDirectorRole } from '../../store-manager/session';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import './operations-director-layout-import.css';

const navItems = [
  { to: '/staff/operations/dashboard', label: 'Tổng quan vận hành', icon: 'ti-dashboard' },
  { to: '/staff/operations/branches', label: 'Quản lý hệ thống chuỗi', icon: 'ti-map-alt' },
  { to: '/staff/operations/master-menu', label: 'Master Menu', icon: 'ti-menu-alt' },
  { to: '/staff/operations/supply-master', label: 'Cung ứng & nguyên liệu', icon: 'ti-package' },
  { to: '/staff/operations/supply-approval', label: 'Phê duyệt cung ứng', icon: 'ti-check-box' },
  { to: '/staff/operations/reports', label: 'Báo cáo chiến lược', icon: 'ti-bar-chart' },
  { to: '/staff/operations/access-policy', label: 'Phân quyền & chính sách', icon: 'ti-lock' },
  { to: '/staff/operations/profile', label: 'Thông tin cá nhân', icon: 'ti-user' },
] as const;

export function OperationsDirectorLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getStaffSession();
  const branches = useOperationsDirectorStore((state) => state.branches);
  const menuSync = useOperationsDirectorStore((state) => state.menuSync);
  const hydrateFromApi = useOperationsDirectorStore((state) => state.hydrateFromApi);

  useEffect(() => {
    void hydrateFromApi();
  }, [hydrateFromApi]);

  if (!session || !isOperationsDirectorRole(session.role)) {
    return <OperationsDirectorAccessDenied />;
  }

  const activeBranches = branches.filter((branch) => branch.status === 'active').length;
  const currentPage = navItems.find((item) => location.pathname.startsWith(item.to));

  const handleLogout = () => {
    clearStaffSession();
    navigate('/staff/login');
  };

  return (
    <div className="operations-director-layout">
      <aside className="operations-director-sidebar">
        <div className="operations-director-brand">
          <div className="operations-director-brand__mark">VNL</div>
          <div>
            <h1>VNL FastFood</h1>
            <strong>Operations Center</strong>
            <p>Quản trị vận hành toàn chuỗi</p>
          </div>
        </div>

        <section className="operations-director-scope-card">
          <p>Phạm vi quản trị</p>
          <h2>Toàn hệ thống</h2>
          <dl>
            <div>
              <dt>Số chi nhánh hoạt động</dt>
              <dd>{activeBranches}/{branches.length}</dd>
            </div>
            <div>
              <dt>Cập nhật dữ liệu gần nhất</dt>
              <dd>{menuSync.lastSyncedAt ? 'Đã có lần đồng bộ menu' : 'Chưa đồng bộ menu (phiên này)'}</dd>
            </div>
          </dl>
        </section>

        <nav className="operations-director-nav" aria-label="Operations director navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `operations-director-nav__item${isActive ? ' operations-director-nav__item--active' : ''}`}>
              <i className={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="operations-director-sidebar__footer">
          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/manager/dashboard')}>
            <i className="ti-control-backward" />
            <span>Store Manager</span>
          </button>
          <button className="sm-btn sm-btn--danger" type="button" onClick={handleLogout}>
            <i className="ti-power-off" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className="operations-director-layout__main">
        <header className="operations-director-header">
          <div>
            <p className="operations-director-header__eyebrow">Role: Giám đốc vận hành • Phạm vi dữ liệu: Toàn chuỗi</p>
            <h2>{currentPage?.label ?? 'Operations Center'}</h2>
          </div>

          <div className="operations-director-user">
            <div className="operations-director-user__avatar">{session.fullName.slice(0, 1).toUpperCase()}</div>
            <div>
              <p className="operations-director-user__name">{session.fullName}</p>
              <p className="operations-director-user__meta">Giám đốc vận hành • {session.email ?? 'operations@vnlfastfood.vn'}</p>
            </div>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/operations/profile')}>
              <i className="ti-user" />
              Tài khoản
            </button>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={handleLogout}>
              <i className="ti-power-off" />
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="operations-director-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function OperationsDirectorAccessDenied() {
  const navigate = useNavigate();

  return (
    <div className="sm-access-denied">
      <section className="sm-access-denied__card">
        <div className="sm-stat-card__icon" style={{ margin: '0 auto 16px' }}>
          <i className="ti-lock" />
        </div>
        <p className="sm-eyebrow">Access denied</p>
        <h1 className="sm-title">Không có quyền truy cập</h1>
        <p className="sm-description">
          Màn hình Operations Center chỉ dành cho tài khoản Giám đốc vận hành. Vui lòng đăng nhập lại bằng đúng vai trò.
        </p>
        <div className="sm-filter-row" style={{ justifyContent: 'center', marginTop: 22 }}>
          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/pos')}>Về POS</button>
          <button className="sm-btn sm-btn--primary" type="button" onClick={() => navigate('/staff/login')}>Đăng nhập lại</button>
        </div>
      </section>
    </div>
  );
}

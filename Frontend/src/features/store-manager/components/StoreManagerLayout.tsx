import { useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearStaffSession, getStaffSession, isStoreManagerRole } from '../session';
import { useStoreManagerStore } from '../store/storeManagerStore';
import './store-manager-layout-import.css';

const navItems = [
  { to: '/staff/manager/dashboard', label: 'Dashboard', icon: 'ti-dashboard' },
  { to: '/staff/manager/employees', label: 'Quản lý nhân sự', icon: 'ti-id-badge' },
  { to: '/staff/manager/orders', label: 'Quản lý đơn hàng', icon: 'ti-receipt' },
  { to: '/staff/manager/menu', label: 'Menu chi nhánh', icon: 'ti-menu-alt' },
  { to: '/staff/manager/analytics', label: 'Thống kê món ăn', icon: 'ti-bar-chart' },
  { to: '/staff/manager/inventory', label: 'Tồn kho chi nhánh', icon: 'ti-package' },
  { to: '/staff/manager/customers', label: 'Chăm sóc khách hàng', icon: 'ti-comments' },
  { to: '/staff/manager/profile', label: 'Thông tin cá nhân', icon: 'ti-user' },
] as const;

export function StoreManagerLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const branch = useStoreManagerStore((state) => state.branch);
  const hydrateFromApi = useStoreManagerStore((state) => state.hydrateFromApi);
  const session = getStaffSession();

  useEffect(() => {
    hydrateFromApi();
  }, [hydrateFromApi]);

  if (!session || !isStoreManagerRole(session.role)) {
    return <StoreManagerAccessDenied />;
  }

  const currentPage = navItems.find((item) => location.pathname.startsWith(item.to));

  const handleLogout = () => {
    clearStaffSession();
    navigate('/staff/login');
  };

  return (
    <div className="store-manager-layout">
      <aside className="store-manager-sidebar">
        <div className="store-manager-brand">
          <div className="store-manager-brand__mark">VNL</div>
          <div>
            <h1 className="store-manager-brand__title">Store Admin</h1>
            <p className="store-manager-brand__subtitle">Quản lý vận hành chi nhánh</p>
          </div>
        </div>

        <section className="store-manager-sidebar__branch">
          <div className="store-manager-sidebar__branch-label">Chi nhánh hiện tại</div>
          <div className="store-manager-sidebar__branch-name">{session.branchName}</div>
          <div className="store-manager-sidebar__branch-address">Branch ID: {session.branchId}</div>
        </section>

        <nav className="store-manager-nav" aria-label="Store manager navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `store-manager-nav__item${isActive ? ' store-manager-nav__item--active' : ''}`}>
              <i className={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="store-manager-sidebar__footer">
          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/pos')}>
            <i className="ti-shopping-cart" />
            <span>Về POS</span>
          </button>
          <button className="sm-btn sm-btn--danger" type="button" onClick={handleLogout}>
            <i className="ti-power-off" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className="store-manager-layout__main">
        <header className="store-manager-header">
          <div>
            <h2 className="store-manager-header__title">{currentPage?.label ?? 'Quản lý chi nhánh'}</h2>
            <p className="store-manager-header__sub">
              Dữ liệu đang được giới hạn theo store_id/branch_id: <strong>{session.branchId}</strong>
            </p>
          </div>

          <div className="store-manager-user">
            <div className="store-manager-user__avatar">{session.fullName.slice(0, 1).toUpperCase()}</div>
            <div>
              <p className="store-manager-user__name">{session.fullName}</p>
              <p className="store-manager-user__role">{session.role} • {session.branchName}</p>
            </div>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/manager/profile')}>
              <i className="ti-user" />
              Tài khoản
            </button>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={handleLogout}>
              <i className="ti-power-off" />
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="store-manager-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function StoreManagerAccessDenied() {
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
          Màn hình này chỉ dành cho tài khoản Store Admin / Store Manager. Tài khoản nhân viên thông thường chỉ được vào POS và đơn online.
        </p>
        <div className="sm-filter-row" style={{ justifyContent: 'center', marginTop: 22 }}>
          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/pos')}>Về POS</button>
          <button className="sm-btn sm-btn--primary" type="button" onClick={() => navigate('/staff/login')}>Đăng nhập lại</button>
        </div>
      </section>
    </div>
  );
}

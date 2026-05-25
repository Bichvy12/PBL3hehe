import { useEffect, useMemo } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearStaffSession, getStaffSession, isStoreManagerRole } from '../session';
import { useStoreManagerStore } from '../store/storeManagerStore';
import { useOperationsDirectorStore } from '../../operations-director/store/operationsDirectorStore';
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
  const setSelectedBranch = useStoreManagerStore((state) => state.setSelectedBranch);
  const session = getStaffSession();

  const isStoreManager = isStoreManagerRole(session?.role);
  const isOpsDirector = session?.role === 'OPERATIONS_DIRECTOR';

  // Operations Director configurations
  const rolePolicies = useOperationsDirectorStore((state) => state.rolePolicies);
  const fetchOperationsCatalog = useOperationsDirectorStore((state) => state.fetchOperationsCatalog);
  const branches = useOperationsDirectorStore((state) => state.branches);
  const fetchBranches = useOperationsDirectorStore((state) => state.fetchBranches);

  useEffect(() => {
    if (isOpsDirector) {
      if (rolePolicies.length === 0) {
        void fetchOperationsCatalog();
      }
      if (branches.length === 0) {
        void fetchBranches();
      }
    }
  }, [isOpsDirector, rolePolicies.length, branches.length, fetchOperationsCatalog, fetchBranches]);

  const opsDirectorHasEmployeeManage = useMemo(() => {
    if (!isOpsDirector) return false;
    const opsPolicy = rolePolicies.find(p => p.id === 'role-operations' || p.id === '3' || p.roleName === 'Giám đốc vận hành');
    return opsPolicy?.permissions.includes('BRANCH_EMPLOYEE_MANAGE') ?? false;
  }, [isOpsDirector, rolePolicies]);

  // Fallback active branch selector for Ops Director
  useEffect(() => {
    if (isOpsDirector && branches.length > 0) {
      const selectedId = useStoreManagerStore.getState().selectedBranchId;
      if (!selectedId) {
        const first = branches[0];
        setSelectedBranch(first.id, first.name);
      }
    }
  }, [isOpsDirector, branches, setSelectedBranch]);

  useEffect(() => {
    if (isStoreManager || opsDirectorHasEmployeeManage) {
      void hydrateFromApi();
    }
  }, [hydrateFromApi, isStoreManager, opsDirectorHasEmployeeManage]);

  if (!session || (!isStoreManager && !opsDirectorHasEmployeeManage)) {
    return <StoreManagerAccessDenied />;
  }

  const visibleNavItems = useMemo(() => {
    if (isStoreManager) return navItems;

    const opsPolicy = rolePolicies.find(p => p.id === 'role-operations' || p.id === '3' || p.roleName === 'Giám đốc vận hành');
    const permissions = opsPolicy?.permissions ?? [];

    return navItems.filter((item) => {
      if (item.to === '/staff/manager/dashboard') return true;
      if (item.to === '/staff/manager/profile') return true;
      if (item.to === '/staff/manager/employees') return permissions.includes('BRANCH_EMPLOYEE_MANAGE');
      if (item.to === '/staff/manager/orders') return permissions.includes('BRANCH_ORDER_VIEW');
      if (item.to === '/staff/manager/menu') return permissions.includes('BRANCH_MENU_CONFIG');
      if (item.to === '/staff/manager/inventory') return permissions.includes('BRANCH_INVENTORY_REQUEST');
      if (item.to === '/staff/manager/analytics') return permissions.includes('STRATEGIC_REPORT_VIEW') || permissions.includes('BRANCH_ORDER_VIEW');
      if (item.to === '/staff/manager/customers') return permissions.includes('BRANCH_ORDER_VIEW') || permissions.includes('ONLINE_ORDER_PROCESS');
      return false;
    });
  }, [isStoreManager, rolePolicies]);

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

        {isOpsDirector ? (
          <section className="store-manager-sidebar__branch">
            <div className="store-manager-sidebar__branch-label">Chi nhánh quản lý (Giám đốc)</div>
            <select
              className="sm-select"
              style={{ width: '100%', marginTop: 6, background: '#1a1d24', color: '#fff', border: '1px solid #3f4450', borderRadius: 4, padding: '4px 8px' }}
              value={branch?.id ?? ''}
              onChange={(e) => {
                const selected = branches.find(b => b.id === e.target.value);
                if (selected) {
                  setSelectedBranch(selected.id, selected.name);
                }
              }}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <div className="store-manager-sidebar__branch-address" style={{ marginTop: 4 }}>Branch ID: {branch?.id}</div>
          </section>
        ) : (
          <section className="store-manager-sidebar__branch">
            <div className="store-manager-sidebar__branch-label">Chi nhánh hiện tại</div>
            <div className="store-manager-sidebar__branch-name">{session.branchName}</div>
            <div className="store-manager-sidebar__branch-address">Branch ID: {session.branchId}</div>
          </section>
        )}

        <nav className="store-manager-nav" aria-label="Store manager navigation">
          {visibleNavItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `store-manager-nav__item${isActive ? ' store-manager-nav__item--active' : ''}`}>
              <i className={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="store-manager-sidebar__footer">
          {isOpsDirector && (
            <button className="sm-btn sm-btn--secondary" type="button" onClick={() => navigate('/staff/operations/dashboard')} style={{ marginBottom: 8, width: '100%' }}>
              <i className="ti-control-backward" />
              <span>Về Operations</span>
            </button>
          )}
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
              Dữ liệu đang được giới hạn theo store_id/branch_id: <strong>{branch?.id ?? session.branchId}</strong>
            </p>
          </div>

          <div className="store-manager-user">
            <div className="store-manager-user__avatar">{session.fullName.slice(0, 1).toUpperCase()}</div>
            <div>
              <p className="store-manager-user__name">{session.fullName}</p>
              <p className="store-manager-user__role">{session.role} • {branch?.name ?? session.branchName}</p>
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

import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { usePosApi } from '../../lib/usePosApi';
import { clearStaffSession, getStaffSession } from '../../features/store-manager/session';

const primaryNavItems = [
  { to: '/staff/pos', label: 'POS', iconClass: 'ti-shopping-cart-full' },
  { to: '/staff/online-orders', label: 'Đơn online', iconClass: 'ti-truck' },
  { to: '/staff/shifts', label: 'Ca làm việc', iconClass: 'ti-timer' },
  { to: '/staff/profile', label: 'Thông tin cá nhân', iconClass: 'ti-user' },
] as const;

export function StaffLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentShift, isShiftOpen, closeShift, resetPosState } = usePosApi();
  const session = getStaffSession();

  if (location.pathname === '/staff/login' || location.pathname.startsWith('/staff/manager') || location.pathname.startsWith('/staff/operations')) {
    return <Outlet />;
  }

  const shiftSummary = !isShiftOpen || !currentShift
    ? 'Chưa mở ca'
    : `${currentShift.shiftName} • Quỹ đầu ca ${formatCurrency(currentShift.openingCash)}`;

  const handleLogout = () => {
    resetPosState();
    clearStaffSession();
    navigate('/staff/login');
  };

  const handleLogoutClick = () => {
    const confirm = window.confirm("Bạn có chắc chắn muốn đăng xuất?");
    if (confirm) {
      handleLogout();
    }
  };

  const handleLandingClick = () => {
    navigate('/');
  };

  const handleQuickCloseShift = async () => {
    if (isShiftOpen && currentShift) {
      const confirm = window.confirm("Bạn có chắc chắn muốn đóng ca làm việc này ngay lập tức? Hệ thống sẽ tự động kết ca và tính toán doanh thu.");
      if (confirm) {
        try {
          const result = await closeShift(0);
          if (result?.success) {
            window.alert("Đã đóng ca thành công!");
            navigate('/staff/shifts');
          } else {
            window.alert(result?.message || "Đóng ca thất bại.");
          }
        } catch (error: any) {
          console.error(error);
          const errMsg = error?.response?.data?.message || error?.response?.data?.Message || error?.message || "Lỗi hệ thống khi đóng ca.";
          window.alert(errMsg);
        }
      }
    } else {
      window.alert("Không có ca làm việc nào đang mở.");
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #E8ECEF 0%, #F5F5F5 100%)',
        padding: 6,
      }}
    >
      <div
        style={{
          minHeight: 'calc(100vh - 12px)',
          display: 'grid',
          gridTemplateColumns: '300px minmax(0, 1fr)',
          gap: 0,
          background: '#F7F7F7',
          borderRadius: 18,
          overflow: 'hidden',
          border: '1px solid #D8DEE4',
        }}
      >
        <aside
          style={{
            background:
              'linear-gradient(180deg, #162033 0%, #121B2C 52%, #0A1120 100%)',
            color: '#FFFFFF',
            padding: '22px 18px 24px',
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100%',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 18,
              background: 'linear-gradient(180deg, #FF4B2B 0%, #DA291C 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 14px 28px rgba(218, 41, 28, 0.32)',
              marginBottom: 18,
            }}
          >
            <i className="ti-briefcase" style={{ fontSize: 24 }} />
          </div>

          <div style={{ marginBottom: 28 }}>
            <div
              style={{
                fontSize: 30,
                fontWeight: 900,
                lineHeight: 1.15,
                marginBottom: 12,
              }}
            >
              VNL FastFood
            </div>
            <div
              style={{
                color: 'rgba(255, 255, 255, 0.82)',
                fontSize: '0.98rem',
                lineHeight: 1.7,
              }}
            >
              Khu vực vận hành nội bộ cho thu ngân và nhân viên xử lý đơn.
            </div>
          </div>

          <div
            style={{
              borderRadius: 24,
              border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(255, 255, 255, 0.06)',
              padding: 18,
              marginBottom: 24,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontWeight: 900,
                fontSize: '1rem',
                marginBottom: 12,
              }}
            >
              <i className="ti-pulse" style={{ color: '#2FE58C' }} />
              <span>{isShiftOpen ? 'Ca đang mở' : 'Ca chưa mở'}</span>
            </div>
            <div
              style={{
                color: 'rgba(255, 255, 255, 0.74)',
                lineHeight: 1.6,
                fontSize: '0.95rem',
              }}
            >
              {shiftSummary}
            </div>
          </div>

          <nav style={{ display: 'grid', gap: 10 }}>
            {primaryNavItems.map((item) => (
              <NavLink key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                {({ isActive }) => (
                  <div
                    style={{
                      minHeight: 66,
                      borderRadius: 22,
                      padding: '0 18px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      color: '#FFFFFF',
                      border: isActive
                        ? '1px solid rgba(255, 199, 44, 0.22)'
                        : '1px solid transparent',
                      background: isActive
                        ? 'linear-gradient(90deg, rgba(218,41,28,0.28) 0%, rgba(255,199,44,0.16) 100%)'
                        : 'transparent',
                      boxShadow: isActive
                        ? '0 12px 26px rgba(0, 0, 0, 0.18)'
                        : 'none',
                      fontWeight: 900,
                      fontSize: '1.05rem',
                    }}
                  >
                    <i className={item.iconClass} style={{ fontSize: 20 }} />
                    <span>{item.label}</span>
                  </div>
                )}
              </NavLink>
            ))}
          </nav>

          <div style={{ marginTop: 'auto', display: 'grid', gap: 10, paddingTop: 22 }}>
            {session ? (
              <div
                style={{
                  borderRadius: 18,
                  border: '1px solid rgba(255,255,255,0.12)',
                  background: 'rgba(255,255,255,0.07)',
                  padding: 14,
                  lineHeight: 1.5,
                }}
              >
                <strong>{session.fullName}</strong>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '.88rem' }}>{session.branchName}</div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleLandingClick}
              style={{
                minHeight: 54,
                borderRadius: 20,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.08)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontWeight: 900,
                fontSize: '1rem',
                cursor: 'pointer',
              }}
            >
              <i className="ti-home" />
              <span>Về landing page</span>
            </button>

            <button
              type="button"
              onClick={handleQuickCloseShift}
              style={{
                minHeight: 54,
                borderRadius: 20,
                border: 'none',
                background: 'linear-gradient(180deg, #FF8A3D 0%, #F05A28 55%, #DA291C 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontWeight: 900,
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 16px 28px rgba(218, 41, 28, 0.28)',
              }}
            >
              <i className="ti-lock" />
              <span>Đóng ca nhanh</span>
            </button>

            <button
              type="button"
              onClick={handleLogoutClick}
              style={{
                minHeight: 54,
                borderRadius: 20,
                border: 'none',
                background: '#DA291C',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontWeight: 900,
                fontSize: '1rem',
                cursor: 'pointer',
              }}
            >
              <i className="ti-power-off" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        <main
          style={{
            minWidth: 0,
            minHeight: '100%',
            background: '#F2F3F5',
            overflow: 'auto',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function formatCurrency(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
}

import { useState } from 'react';
import { StoreManagerPageHeading, StoreManagerStatCard } from '../components/StoreManagerPrimitives';
import { getStaffSession } from '../session';
import { useStoreManagerStore } from '../store/storeManagerStore';
import { formatStaffRole, useStaffAuthStore } from '../../auth/store/staffAuthStore';
import { formatDateTime, formatVnd, inventoryStatusLabel, orderStatusBadge, orderStatusLabel } from '../utils';

export function StoreManagerDashboardPage() {
  const [resetResult, setResetResult] = useState('');
  const session = getStaffSession();
  const branch = useStoreManagerStore((state) => state.branch);
  const employees = useStoreManagerStore((state) => state.employees);
  const updateEmployee = useStoreManagerStore((state) => state.updateEmployee);
  const orders = useStoreManagerStore((state) => state.orders);
  const menuStates = useStoreManagerStore((state) => state.menuStates);
  const inventory = useStoreManagerStore((state) => state.inventory);
  const importRequests = useStoreManagerStore((state) => state.importRequests);
  const feedbacks = useStoreManagerStore((state) => state.feedbacks);
  const dishStats = useStoreManagerStore((state) => state.dishStats);
  const loading = useStoreManagerStore((state) => state.loading);
  const passwordResetRequests = useStaffAuthStore((state) => state.passwordResetRequests);
  const resolvePasswordResetRequest = useStaffAuthStore((state) => state.resolvePasswordResetRequest);
  const accounts = useStaffAuthStore((state) => state.accounts);

  const today = new Date().toLocaleDateString('en-CA');
  const todayOrders = orders.filter((order) => order.orderDate === today);
  const todayRevenue = todayOrders.filter((order) => order.status === 'completed').reduce((sum, order) => sum + order.total, 0);
  const soldOutCount = menuStates.filter((item) => item.stockStatus === 'sold-out' || !item.enabled).length;
  const pendingImportCount = importRequests.filter((request) => request.status === 'pending').length;
  const newFeedbackCount = feedbacks.filter((feedback) => feedback.status === 'new').length;

  const todayCompletedOrders = todayOrders.filter((order) => order.status === 'completed');
  const dishSalesMap: Record<string, { dishName: string; quantitySold: number; revenue: number }> = {};
  todayCompletedOrders.forEach((order) => {
    order.items.forEach((item) => {
      if (!dishSalesMap[item.name]) {
        dishSalesMap[item.name] = {
          dishName: item.name,
          quantitySold: 0,
          revenue: 0,
        };
      }
      dishSalesMap[item.name].quantitySold += item.quantity;
      dishSalesMap[item.name].revenue += item.quantity * item.price;
    });
  });
  const topDishes = Object.values(dishSalesMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const urgentInventory = inventory.filter((item) => item.status !== 'safe');
  const pendingPasswordRequests = passwordResetRequests.filter((request) => {
    const targetAccount = accounts.find((a) => a.id === request.targetAccountId);
    const isTargetMe = request.targetAccountId === session?.accountId 
      || (targetAccount && targetAccount.username === session?.username);
    return (
      request.status === 'pending'
      && request.targetRole === 'STORE_MANAGER'
      && isTargetMe
    );
  });

  const handleResolvePasswordRequest = async (requestId: string, username: string) => {
    const employee = employees.find((item) => item.username === username);
    let customPassword: string | undefined = undefined;
    if (employee && employee.dateOfBirth) {
      const dateOnly = employee.dateOfBirth.split('T')[0];
      const parts = dateOnly.split('-'); // YYYY-MM-DD
      if (parts.length === 3) {
        customPassword = `${parts[2]}${parts[1]}${parts[0]}`;
      }
    }
    const result = resolvePasswordResetRequest(requestId, session?.fullName ?? 'Quản lý chi nhánh', customPassword);
    if (result.ok && result.temporaryPassword) {
      if (employee) {
        await updateEmployee(employee.id, { password: result.temporaryPassword, status: 'active' });
      }
      setResetResult(`${result.message} Mật khẩu tạm: ${result.temporaryPassword}`);
      return;
    }

    setResetResult(result.message);
  };

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Store manager workspace"
        title={`Tổng quan ${session?.branchName ?? branch.name}`}
      />

      <div className="sm-grid sm-grid--stats">
        <StoreManagerStatCard label="Tổng đơn hôm nay" value={loading.orders ? '...' : todayOrders.length} hint="Bao gồm POS và online" icon="ti-receipt" />
        <StoreManagerStatCard label="Doanh thu hôm nay" value={loading.orders ? '...' : formatVnd(todayRevenue)} hint="Chỉ tính đơn hoàn tất" icon="ti-wallet" />
        <StoreManagerStatCard label="Món đang hết" value={loading.menu ? '...' : soldOutCount} hint="Theo trạng thái chi nhánh" icon="ti-alert" />
        <StoreManagerStatCard label="Yêu cầu nhập hàng" value={loading.importRequests ? '...' : pendingImportCount} hint="Đang chờ xử lý" icon="ti-package" />
        <StoreManagerStatCard label="Quên mật khẩu" value={pendingPasswordRequests.length} hint="Chờ cấp lại" icon="ti-lock" />
      </div>

      {(pendingPasswordRequests.length > 0 || resetResult) ? (
        <section className="sm-card">
          <div className="sm-toolbar">
            <div>
              <p className="sm-eyebrow">Password reset inbox</p>
              <h2 style={{ margin: 0 }}>Thông báo quên mật khẩu nhân viên</h2>
              <p className="sm-muted" style={{ margin: '6px 0 0' }}>
                Chỉ hiển thị yêu cầu của nhân viên POS thuộc {session?.branchName ?? branch.name}.
              </p>
            </div>
            <span className="sm-badge sm-badge--yellow">{pendingPasswordRequests.length} yêu cầu chờ</span>
          </div>

          {resetResult ? <p className="sm-badge sm-badge--green" style={{ width: 'fit-content' }}>{resetResult}</p> : null}

          <div className="sm-list">
            {pendingPasswordRequests.map((request) => (
              <div className="sm-list-item" key={request.id}>
                <div>
                  <p className="sm-list-item__title">{request.fullName} • {request.username}</p>
                  <p className="sm-list-item__meta">
                    {formatStaffRole(request.role)} • {request.branchName} • Gửi lúc {formatDateTime(request.createdAt)}
                  </p>
                </div>
                <button className="sm-btn sm-btn--primary" type="button" onClick={() => handleResolvePasswordRequest(request.id, request.username)}>
                  Cấp mật khẩu mới
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="sm-grid sm-grid--two">
        <section className="sm-card">
          <div className="sm-toolbar">
            <div>
              <p className="sm-eyebrow">Order monitoring</p>
              <h2 style={{ margin: 0 }}>Đơn hàng gần đây</h2>
            </div>
          </div>
          {loading.orders ? (
            <p className="sm-muted" style={{ padding: 16 }}>Đang tải...</p>
          ) : (
            <div className="sm-table-wrap">
              <table className="sm-table">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Nhân viên</th>
                    <th>Trạng thái</th>
                    <th>Tổng tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.code}</strong><br /><span className="sm-muted">{formatDateTime(order.createdAt)}</span></td>
                      <td>{order.customerName}<br /><span className="sm-muted">{order.type}</span></td>
                      <td>{order.handledBy}</td>
                      <td><span className={orderStatusBadge(order.status)}>{orderStatusLabel(order.status)}</span></td>
                      <td><strong>{formatVnd(order.total)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="sm-card">
          <p className="sm-eyebrow">Inventory alert</p>
          <h2 style={{ marginTop: 0 }}>Tồn kho cần xử lý</h2>
          {loading.inventory ? (
            <p className="sm-muted" style={{ padding: 16 }}>Đang tải...</p>
          ) : (
            <div className="sm-list">
              {urgentInventory.map((item) => (
                <div className="sm-list-item" key={item.id}>
                  <p className="sm-list-item__title">{item.name}</p>
                  <p className="sm-list-item__meta">
                    Còn {item.quantity} {item.unit} • Ngưỡng {item.warningThreshold} {item.unit}
                  </p>
                  <span className={item.status === 'low' ? 'sm-badge sm-badge--yellow' : 'sm-badge sm-badge--red'}>
                    {inventoryStatusLabel(item.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="sm-card">
        <div className="sm-toolbar">
          <div>
            <p className="sm-eyebrow">Best seller today</p>
            <h2 style={{ margin: 0 }}>Top món bán chạy trong ngày</h2>
          </div>
        </div>
        {loading.analytics ? (
          <p className="sm-muted" style={{ padding: 16 }}>Đang tải...</p>
        ) : topDishes.length === 0 ? (
          <p className="sm-muted" style={{ padding: 16 }}>Hôm nay chi nhánh chưa bán được đơn hàng nào để tính món bán chạy.</p>
        ) : (
          <div className="sm-list">
            {topDishes.map((dish, index) => {
              const maxRevenue = topDishes[0]?.revenue || 1;
              return (
                <div className="sm-chart-row" key={dish.dishName}>
                  <strong>#{index + 1} {dish.dishName}</strong>
                  <div className="sm-progress-bar"><div className="sm-progress-bar__fill" style={{ width: `${Math.max(8, Math.round((dish.revenue / maxRevenue) * 100))}%` }} /></div>
                  <div><strong>{dish.quantitySold}</strong> món<br /><span className="sm-muted">{formatVnd(dish.revenue)}</span></div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

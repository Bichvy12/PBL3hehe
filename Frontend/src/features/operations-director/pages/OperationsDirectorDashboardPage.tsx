import { useState } from 'react';
import { getStaffSession } from '../../store-manager/session';
import { formatStaffRole, useStaffAuthStore } from '../../auth/store/staffAuthStore';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import { clampPercent, formatCompactVnd, formatDateTime, formatVnd, operationKpiStatusBadge, operationKpiStatusLabel } from '../utils';

export function OperationsDirectorDashboardPage() {
  const [resetResult, setResetResult] = useState('');
  const session = getStaffSession();
  const branches = useOperationsDirectorStore((state) => state.branches);
  const importRequests = useOperationsDirectorStore((state) => state.importRequests);
  const bestSellers = useOperationsDirectorStore((state) => state.bestSellers);
  const branchPerformance = useOperationsDirectorStore((state) => state.branchPerformance);
  const revenueStats = useOperationsDirectorStore((state) => state.revenueStats);
  const operationKpis = useOperationsDirectorStore((state) => state.operationKpis);
  const ingredients = useOperationsDirectorStore((state) => state.ingredients);
  const menuSync = useOperationsDirectorStore((state) => state.menuSync);

  const passwordResetRequests = useStaffAuthStore((state) => state.passwordResetRequests);
  const resolvePasswordResetRequest = useStaffAuthStore((state) => state.resolvePasswordResetRequest);

  const todayStats = revenueStats.find((item) => item.period === 'today') ?? {
    period: 'today' as const,
    revenue: 0,
    orders: 0,
    averageOrderValue: 0,
    growthRate: 0,
  };
  const activeBranches = branches.filter((branch) => branch.status === 'active').length;
  const pausedBranches = branches.filter((branch) => branch.status === 'paused').length;
  const pendingImportRequests = importRequests.filter((request) => request.status === 'pending').length;
  const urgentRequests = importRequests.filter((request) => request.status === 'pending' && request.priority === 'urgent');
  const goodKpis = operationKpis.filter((kpi) => kpi.status === 'good').length;
  const kpiRate = operationKpis.length > 0 ? Math.round((goodKpis / operationKpis.length) * 100) : 0;
  const inactiveIngredients = ingredients.filter((item) => item.status === 'inactive').length;
  const maxRevenue = Math.max(...branchPerformance.map((branch) => branch.revenue), 1);
  const pendingManagerPasswordRequests = passwordResetRequests.filter((request) => (
    request.status === 'pending'
    && request.targetRole === 'OPERATIONS_DIRECTOR'
    && request.targetAccountId === session?.accountId
  ));

  const handleResolvePasswordRequest = (requestId: string) => {
    const result = resolvePasswordResetRequest(requestId, session?.fullName ?? 'Giám đốc vận hành');
    if (result.ok && result.temporaryPassword) {
      setResetResult(`${result.message} Mật khẩu tạm: ${result.temporaryPassword}`);
      return;
    }

    setResetResult(result.message);
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Operations center"
        title="Tổng quan vận hành toàn chuỗi"
        description="Theo dõi doanh thu, chi nhánh, hiệu suất vận hành, cảnh báo cấp chuỗi và yêu cầu cấp lại mật khẩu của quản lý chi nhánh."
        action={<button className="sm-btn sm-btn--secondary" type="button">Tải khi mở Operations Center</button>}
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Doanh thu hôm nay" value={formatCompactVnd(todayStats.revenue)} hint={`AOV ${formatVnd(todayStats.averageOrderValue)}`} icon="ti-wallet" />
        <OperationsDirectorStatCard label="Tổng chi nhánh" value={branches.length} hint={`${activeBranches} đang hoạt động`} icon="ti-map-alt" />
        <OperationsDirectorStatCard label="Đơn hàng hôm nay" value={todayStats.orders} hint={`Tăng trưởng ${todayStats.growthRate}%`} icon="ti-receipt" />
        <OperationsDirectorStatCard label="Chờ duyệt cung ứng" value={pendingImportRequests} hint={`${urgentRequests.length} yêu cầu khẩn cấp`} icon="ti-alert" />
        <OperationsDirectorStatCard label="Quên mật khẩu quản lý" value={pendingManagerPasswordRequests.length} hint="Chờ cấp lại" icon="ti-lock" />
      </div>

      {(pendingManagerPasswordRequests.length > 0 || resetResult) ? (
        <OperationsDirectorSection title="Yêu cầu quên mật khẩu của quản lý chi nhánh" description="Khi quản lý chi nhánh quên mật khẩu, yêu cầu sẽ chuyển về giám đốc vận hành để cấp mật khẩu tạm.">
          {resetResult ? <p className="sm-badge sm-badge--green" style={{ width: 'fit-content' }}>{resetResult}</p> : null}
          <div className="sm-list">
            {pendingManagerPasswordRequests.map((request) => (
              <div className="sm-list-item" key={request.id}>
                <div>
                  <p className="sm-list-item__title">{request.fullName} • {request.username}</p>
                  <p className="sm-list-item__meta">
                    {formatStaffRole(request.role)} • {request.branchName} • Gửi lúc {formatDateTime(request.createdAt)}
                  </p>
                </div>
                <button className="sm-btn sm-btn--primary" type="button" onClick={() => handleResolvePasswordRequest(request.id)}>
                  Cấp mật khẩu mới
                </button>
              </div>
            ))}
          </div>
        </OperationsDirectorSection>
      ) : null}

      <div className="sm-grid sm-grid--two">
        <OperationsDirectorSection title="Top 5 chi nhánh doanh thu cao" description="So sánh nhanh hiệu suất theo doanh thu trong ngày.">
          {branchPerformance.slice(0, 5).map((branch) => (
            <div className="sm-chart-row" key={branch.branchId}>
              <strong>{branch.branchName}</strong>
              <div className="sm-progress-bar">
                <div className="sm-progress-bar__fill" style={{ width: `${clampPercent((branch.revenue / maxRevenue) * 100)}%` }} />
              </div>
              <span>{formatCompactVnd(branch.revenue)}</span>
            </div>
          ))}
        </OperationsDirectorSection>

        <OperationsDirectorSection title="Cảnh báo vận hành" description="Các điểm cần kiểm tra trước khi kết thúc ngày.">
          <div className="operations-director-alert-list">
            {pausedBranches > 0 ? (
              <div className="operations-director-alert"><i className="ti-control-pause" /><div><strong>Chi nhánh tạm ngưng</strong>{pausedBranches} chi nhánh đang không hoạt động.</div></div>
            ) : null}
            {inactiveIngredients > 0 ? (
              <div className="operations-director-alert"><i className="ti-package" /><div><strong>Nguyên liệu chưa kích hoạt</strong>{inactiveIngredients} nguyên liệu cần kiểm tra supplier/BOM.</div></div>
            ) : null}
            {urgentRequests.map((request) => (
              <div className="operations-director-alert" key={request.id}><i className="ti-alert" /><div><strong>Yêu cầu urgent</strong>{request.branchName} cần {request.quantity} {request.unit} {request.ingredientName}.</div></div>
            ))}
            {menuSync.status === 'idle' ? (
              <div className="operations-director-alert"><i className="ti-reload" /><div><strong>Menu chưa đồng bộ</strong>Master menu chưa được đẩy xuống toàn chuỗi trong phiên hiện tại.</div></div>
            ) : (
              <div className="operations-director-alert"><i className="ti-check" /><div><strong>Menu đã đồng bộ</strong>Cập nhật gần nhất: {menuSync.lastSyncedAt ? formatDateTime(menuSync.lastSyncedAt) : '—'}.</div></div>
            )}
          </div>
        </OperationsDirectorSection>
      </div>

      <div className="sm-grid sm-grid--two">
        <OperationsDirectorSection title="Top 5 bestseller toàn hệ thống" description="Tỷ trọng đóng góp doanh thu theo món.">
          {bestSellers.slice(0, 5).map((item, index) => (
            <div className="sm-chart-row" key={item.productId}>
              <strong>#{index + 1} {item.productName}</strong>
              <div className="sm-progress-bar">
                <div className="sm-progress-bar__fill" style={{ width: `${clampPercent(item.contributionRate * 3)}%` }} />
              </div>
              <span>{item.contributionRate}%</span>
            </div>
          ))}
        </OperationsDirectorSection>

        <OperationsDirectorSection title="KPI vận hành" description="Đánh giá mục tiêu chiến lược theo bộ chỉ số nội bộ.">
          <div className="sm-grid">
            {operationKpis.map((kpi) => (
              <div className="sm-list-item operations-director-kpi-card" key={kpi.id}>
                <div className="sm-toolbar" style={{ marginBottom: 0 }}>
                  <h3>{kpi.name}</h3>
                  <span className={operationKpiStatusBadge(kpi.status)}>{operationKpiStatusLabel(kpi.status)}</span>
                </div>
                <div className="operations-director-kpi-card__value">{kpi.value}{kpi.unit}</div>
                <div className="sm-muted">Mục tiêu: {kpi.target}{kpi.unit}</div>
              </div>
            ))}
          </div>
        </OperationsDirectorSection>
      </div>
    </div>
  );
}

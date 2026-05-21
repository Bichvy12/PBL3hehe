import { useState } from 'react';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import type { ReportPeriod } from '../types';
import { clampPercent, formatCompactVnd, formatVnd, operationKpiStatusBadge, operationKpiStatusLabel } from '../utils';

const periodLabels: Record<ReportPeriod, string> = {
  today: 'Hôm nay',
  '7days': '7 ngày',
  month: 'Tháng này',
  quarter: 'Quý này',
};

export function OperationsDirectorReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>('today');
  const revenueStats = useOperationsDirectorStore((state) => state.revenueStats);
  const branchPerformance = useOperationsDirectorStore((state) => state.branchPerformance);
  const bestSellers = useOperationsDirectorStore((state) => state.bestSellers);
  const operationKpis = useOperationsDirectorStore((state) => state.operationKpis);

  const currentStats = revenueStats.find((item) => item.period === period) ?? revenueStats[0];
  const maxContribution = Math.max(...bestSellers.map((item) => item.contributionRate), 1);

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Strategic reports"
        title="Báo cáo & phân tích chiến lược"
        description="Theo dõi doanh thu toàn chuỗi, hiệu suất chi nhánh, bestseller và KPI vận hành."
        action={
          <select className="sm-select" value={period} onChange={(event) => setPeriod(event.target.value as ReportPeriod)}>
            {Object.entries(periodLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        }
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Doanh thu toàn chuỗi" value={formatCompactVnd(currentStats.revenue)} hint={periodLabels[period]} icon="ti-wallet" />
        <OperationsDirectorStatCard label="Tổng đơn hàng" value={currentStats.orders} hint="POS + Online" icon="ti-receipt" />
        <OperationsDirectorStatCard label="AOV" value={formatVnd(currentStats.averageOrderValue)} hint="Giá trị đơn TB" icon="ti-stats-up" />
        <OperationsDirectorStatCard label="Tăng trưởng" value={`${currentStats.growthRate}%`} hint="So với kỳ trước" icon="ti-bar-chart" />
        <OperationsDirectorStatCard label="Số KPI" value={operationKpis.length} hint="Bộ chỉ số vận hành" icon="ti-medall" />
      </div>

      <OperationsDirectorSection title="So sánh hiệu suất chi nhánh" description="Bảng tổng hợp doanh thu, đơn hàng, tốc độ chuẩn bị và đánh giá khách hàng.">
        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead><tr><th>Chi nhánh</th><th>Doanh thu</th><th>Đơn hàng</th><th>Tăng trưởng</th><th>Tỷ lệ hủy</th><th>Chuẩn bị TB</th><th>Rating</th></tr></thead>
            <tbody>
              {branchPerformance.map((branch) => (
                <tr key={branch.branchId}>
                  <td><strong>{branch.branchName}</strong></td>
                  <td>{formatVnd(branch.revenue)}</td>
                  <td>{branch.orders}</td>
                  <td><span className={branch.growthRate >= 0 ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--red'}>{branch.growthRate}%</span></td>
                  <td>{branch.cancellationRate}%</td>
                  <td>{branch.avgPreparationTime} phút</td>
                  <td>{branch.customerRating || '—'}/5</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </OperationsDirectorSection>

      <div className="sm-grid sm-grid--two">
        <OperationsDirectorSection title="Bestseller toàn hệ thống" description="Xếp hạng món theo số lượng bán và tỷ trọng đóng góp.">
          {bestSellers.map((item, index) => (
            <div className="sm-chart-row" key={item.productId}>
              <strong>#{index + 1} {item.productName}</strong>
              <div className="sm-progress-bar"><div className="sm-progress-bar__fill" style={{ width: `${clampPercent((item.contributionRate / maxContribution) * 100)}%` }} /></div>
              <span>{item.quantitySold} phần</span>
            </div>
          ))}
        </OperationsDirectorSection>

        <OperationsDirectorSection title="KPI vận hành" description="Đối chiếu giá trị thực tế với mục tiêu chiến lược.">
          <div className="sm-grid">
            {operationKpis.map((kpi) => {
              const percent = kpi.name.includes('Tỷ lệ hủy') || kpi.name.includes('hết món')
                ? clampPercent((kpi.target / Math.max(kpi.value, 0.1)) * 100)
                : clampPercent((kpi.value / kpi.target) * 100);
              return (
                <article className="sm-list-item operations-director-kpi-card" key={kpi.id}>
                  <div className="sm-toolbar" style={{ marginBottom: 0 }}>
                    <h3>{kpi.name}</h3>
                    <span className={operationKpiStatusBadge(kpi.status)}>{operationKpiStatusLabel(kpi.status)}</span>
                  </div>
                  <div className="operations-director-kpi-card__value">{kpi.value}{kpi.unit}</div>
                  <div className="sm-progress-bar"><div className="sm-progress-bar__fill" style={{ width: `${percent}%` }} /></div>
                  <div className="sm-muted">Mục tiêu: {kpi.target}{kpi.unit}</div>
                </article>
              );
            })}
          </div>
        </OperationsDirectorSection>
      </div>
    </div>
  );
}

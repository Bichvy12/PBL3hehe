import { useCallback, useEffect, useMemo, useState } from 'react';
import { StoreManagerPageHeading, StoreManagerStatCard } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import { formatVnd } from '../utils';

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function defaultFrom(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return toDateStr(d);
}

function defaultTo(): string {
  return toDateStr(new Date());
}

function formatDisplayDate(dateStr: string): string {
  const parts = dateStr.split('-');
  return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : dateStr;
}

export function StoreManagerAnalyticsPage() {
  const revenueData = useStoreManagerStore((s) => s.revenueData);
  const topDishes = useStoreManagerStore((s) => s.topDishes);
  const fetchAnalytics = useStoreManagerStore((s) => s.fetchAnalytics);
  const loading = useStoreManagerStore((s) => s.loading);

  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);

  const handleFetch = useCallback(() => {
    fetchAnalytics(from, to);
  }, [fetchAnalytics, from, to]);

  // Fetch on mount and when dates change
  useEffect(() => {
    handleFetch();
  }, [handleFetch]);

  const totalRevenue = revenueData?.totalRevenue ?? 0;
  const orderCount = revenueData?.orderCount ?? 0;
  const averageOrderValue = revenueData?.averageOrderValue ?? 0;
  const dailyRevenue = revenueData?.dailyRevenue ?? [];

  const sortedTopDishes = useMemo(
    () => [...topDishes].sort((a, b) => b.totalRevenue - a.totalRevenue),
    [topDishes],
  );

  const maxRevenue = sortedTopDishes[0]?.totalRevenue || 1;
  const totalDishRevenue = sortedTopDishes.reduce((sum, d) => sum + d.totalRevenue, 0);
  const bestSeller = sortedTopDishes[0];

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Food sales analytics"
        title="Thống kê & phân tích món ăn"
        description="Theo dõi số lượng bán, doanh thu theo món, tỷ lệ đóng góp doanh thu và xếp hạng bestseller trong phạm vi chi nhánh hiện tại."
        action={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              className="sm-input"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
            <span>→</span>
            <input
              className="sm-input"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        }
      />

      {loading.analytics ? (
        <div style={{ padding: 32, textAlign: 'center' }}>
          <span className="sm-muted">Đang tải dữ liệu phân tích...</span>
        </div>
      ) : (
        <>
          <div className="sm-grid sm-grid--three">
            <StoreManagerStatCard label="Tổng doanh thu" value={formatVnd(totalRevenue)} hint="Trong khoảng thời gian đã chọn" icon="ti-money" />
            <StoreManagerStatCard label="Số đơn hàng" value={orderCount} hint="Tổng đơn trong kỳ" icon="ti-shopping-cart" />
            <StoreManagerStatCard label="Giá trị TB / đơn" value={formatVnd(averageOrderValue)} hint={bestSeller ? `Bestseller: ${bestSeller.dishName}` : 'Chưa có dữ liệu'} icon="ti-crown" />
          </div>

          <section className="sm-card">
            <div className="sm-toolbar">
              <div>
                <p className="sm-eyebrow">Daily revenue</p>
                <h2 style={{ margin: 0 }}>Doanh thu theo ngày</h2>
              </div>
              <span className="sm-badge sm-badge--gray">{formatDisplayDate(from)} → {formatDisplayDate(to)}</span>
            </div>
            {dailyRevenue.length > 0 ? (
              <div className="sm-column-chart">
                {dailyRevenue.map((day) => {
                  const maxDailyAmount = Math.max(...dailyRevenue.map((d) => d.amount), 1);
                  const barHeight = Math.max(6, Math.round((day.amount / maxDailyAmount) * 75));
                  const parts = day.date.split('-');
                  const formattedDate = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : day.date;
                  const shortDate = parts.length === 3 ? `${parts[2]}/${parts[1]}` : day.date;
                  return (
                    <div className="sm-column-chart__item" key={day.date}>
                      <div className="sm-column-chart__bar-wrap">
                        <div className="sm-column-chart__tooltip">
                          <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8', display: 'block', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '100%', paddingBottom: '2px', marginBottom: '2px', textAlign: 'center' }}>
                            {formattedDate}
                          </span>
                          <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#ffffff', display: 'block', textAlign: 'center' }}>
                            {formatVnd(day.amount)}
                          </span>
                          <span style={{ fontSize: '0.68rem', color: '#cbd5e1', display: 'block', textAlign: 'center' }}>
                            {day.orders} đơn
                          </span>
                        </div>
                        <div
                          className="sm-column-chart__bar"
                          style={{ height: `${barHeight}%` }}
                          title={`${formattedDate}: ${formatVnd(day.amount)} (${day.orders} đơn)`}
                        />
                      </div>
                      <span className="sm-column-chart__label">{shortDate}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <span className="sm-muted">Chưa có dữ liệu doanh thu theo ngày</span>
              </div>
            )}
          </section>

          <section className="sm-card">
            <div className="sm-toolbar">
              <div>
                <p className="sm-eyebrow">Contribution chart</p>
                <h2 style={{ margin: 0 }}>Biểu đồ đóng góp doanh thu</h2>
              </div>
              <span className="sm-badge sm-badge--gray">{formatDisplayDate(from)} → {formatDisplayDate(to)}</span>
            </div>
            {sortedTopDishes.length > 0 ? (
              <div className="sm-list">
                {sortedTopDishes.map((row, index) => {
                  const percent = totalDishRevenue > 0 ? Math.round((row.totalRevenue / totalDishRevenue) * 100) : 0;
                  return (
                    <div className="sm-chart-row" key={row.dishId}>
                      <strong>#{index + 1} {row.dishName}</strong>
                      <div className="sm-progress-bar"><div className="sm-progress-bar__fill" style={{ width: `${Math.max(8, Math.round((row.totalRevenue / maxRevenue) * 100))}%` }} /></div>
                      <div><strong>{percent}%</strong><br /><span className="sm-muted">{formatVnd(row.totalRevenue)}</span></div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <span className="sm-muted">Chưa có dữ liệu món bán chạy</span>
              </div>
            )}
          </section>

          <section className="sm-card">
            <div className="sm-table-wrap">
              <table className="sm-table">
                <thead>
                  <tr>
                    <th>Xếp hạng</th>
                    <th>Tên món</th>
                    <th>Số lượng bán</th>
                    <th>Doanh thu theo món</th>
                    <th>Tỷ lệ đóng góp</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTopDishes.map((row, index) => {
                    const percent = totalDishRevenue > 0 ? ((row.totalRevenue / totalDishRevenue) * 100).toFixed(1) : '0';
                    return (
                      <tr key={row.dishId}>
                        <td><span className={index === 0 ? 'sm-badge sm-badge--yellow' : 'sm-badge sm-badge--gray'}>#{index + 1}</span></td>
                        <td><strong>{row.dishName}</strong></td>
                        <td>{row.totalQuantity}</td>
                        <td><strong>{formatVnd(row.totalRevenue)}</strong></td>
                        <td>{percent}%</td>
                        <td>{index === 0 ? 'Bestseller' : 'Theo dõi thêm'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

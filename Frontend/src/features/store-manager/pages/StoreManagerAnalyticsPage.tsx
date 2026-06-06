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
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());

  const handleFetch = useCallback(() => {
    if (viewMode === 'daily') {
      fetchAnalytics(from, to);
    } else {
      fetchAnalytics(`${selectedYear}-01-01`, `${selectedYear}-12-31`);
    }
  }, [fetchAnalytics, from, to, viewMode, selectedYear]);

  // Fetch on mount and when dates/year change
  useEffect(() => {
    handleFetch();
  }, [handleFetch]);

  const totalRevenue = revenueData?.totalRevenue ?? 0;
  const orderCount = revenueData?.orderCount ?? 0;
  const averageOrderValue = revenueData?.averageOrderValue ?? 0;
  const dailyRevenue = revenueData?.dailyRevenue ?? [];

  const monthlyRevenue = useMemo(() => {
    // Generate 12 months for the selected year
    const months = Array.from({ length: 12 }, (_, i) => {
      const monthNum = i + 1;
      const monthStr = monthNum < 10 ? `0${monthNum}` : `${monthNum}`;
      return {
        date: `${selectedYear}-${monthStr}`,
        amount: 0,
        orders: 0,
      };
    });

    // Populate data from dailyRevenue
    dailyRevenue.forEach((day) => {
      const parts = day.date.split('-');
      if (parts.length === 3) {
        const year = parts[0];
        const month = parts[1];
        if (year === String(selectedYear)) {
          const monthIndex = parseInt(month, 10) - 1;
          if (monthIndex >= 0 && monthIndex < 12) {
            months[monthIndex].amount += day.amount;
            months[monthIndex].orders += day.orders;
          }
        }
      }
    });

    return months;
  }, [dailyRevenue, selectedYear]);

  const chartData = viewMode === 'daily' ? dailyRevenue : monthlyRevenue;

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
        action={
          viewMode === 'daily' ? (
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
          ) : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontWeight: 800, fontSize: '0.88rem', color: '#475467' }}>Chọn năm thống kê:</span>
              <select
                className="sm-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                style={{ minWidth: 120, fontWeight: 700 }}
              >
                {Array.from({ length: 4 }, (_, i) => {
                  const y = new Date().getFullYear() - i;
                  return (
                    <option key={y} value={y}>
                      Năm {y}
                    </option>
                  );
                })}
              </select>
            </div>
          )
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
                <p className="sm-eyebrow">{viewMode === 'daily' ? 'Daily revenue' : 'Monthly revenue'}</p>
                <h2 style={{ margin: 0 }}>
                  {viewMode === 'daily' ? 'Doanh thu theo ngày' : 'Doanh thu theo tháng'}
                </h2>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 4, background: '#eef2f6', padding: 4, borderRadius: 12 }}>
                  <button
                    type="button"
                    onClick={() => setViewMode('daily')}
                    style={{
                      border: 'none',
                      background: viewMode === 'daily' ? '#fff' : 'transparent',
                      color: viewMode === 'daily' ? '#1c1c1c' : '#64748b',
                      fontWeight: viewMode === 'daily' ? 800 : 500,
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      boxShadow: viewMode === 'daily' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    Theo ngày
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('monthly')}
                    style={{
                      border: 'none',
                      background: viewMode === 'monthly' ? '#fff' : 'transparent',
                      color: viewMode === 'monthly' ? '#1c1c1c' : '#64748b',
                      fontWeight: viewMode === 'monthly' ? 800 : 500,
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      boxShadow: viewMode === 'monthly' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    Theo tháng
                  </button>
                </div>
                <span className="sm-badge sm-badge--gray">
                  {viewMode === 'daily' 
                    ? `${formatDisplayDate(from)} → ${formatDisplayDate(to)}` 
                    : `Năm ${selectedYear}`}
                </span>
              </div>
            </div>
            {chartData.length > 0 ? (
              <div>
                <div className="sm-column-chart">
                  {chartData.map((item) => {
                    const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);
                    const barHeight = Math.max(6, Math.round((item.amount / maxAmount) * 75));
                    const isDaily = viewMode === 'daily';
                    
                    const formattedDate = isDaily 
                      ? (item.date.split('-').length === 3 ? `${item.date.split('-')[2]}-${item.date.split('-')[1]}-${item.date.split('-')[0]}` : item.date)
                      : `Tháng ${item.date.split('-')[1]}/${item.date.split('-')[0]}`;
                    
                    const shortDate = isDaily
                      ? (item.date.split('-').length === 3 ? `${item.date.split('-')[2]}/${item.date.split('-')[1]}` : item.date)
                      : `T${parseInt(item.date.split('-')[1], 10)}`;

                    return (
                      <div className="sm-column-chart__item" key={item.date}>
                        <div className="sm-column-chart__bar-wrap">
                          <div className="sm-column-chart__tooltip">
                            <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8', display: 'block', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '100%', paddingBottom: '2px', marginBottom: '2px', textAlign: 'center' }}>
                              {formattedDate}
                            </span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#ffffff', display: 'block', textAlign: 'center' }}>
                              {formatVnd(item.amount)}
                            </span>
                            <span style={{ fontSize: '0.68rem', color: '#cbd5e1', display: 'block', textAlign: 'center' }}>
                              {item.orders} đơn
                            </span>
                          </div>
                          <div
                            className="sm-column-chart__bar"
                            style={{ height: `${barHeight}%` }}
                            title={`${formattedDate}: ${formatVnd(item.amount)} (${item.orders} đơn)`}
                          />
                        </div>
                        <span className="sm-column-chart__label">{shortDate}</span>
                      </div>
                    );
                  })}
                </div>

                {viewMode === 'monthly' && (
                  <div style={{ marginTop: 24, borderTop: '1px solid #edf1f5', paddingTop: 20 }}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: 800 }}>Bảng chi tiết doanh thu theo tháng</h3>
                    <div className="sm-table-wrap">
                      <table className="sm-table" style={{ minWidth: '100%' }}>
                        <thead>
                          <tr>
                            <th>Tháng</th>
                            <th>Doanh thu</th>
                            <th>Số đơn hàng</th>
                            <th>Giá trị TB / đơn</th>
                          </tr>
                        </thead>
                        <tbody>
                          {monthlyRevenue.map((row) => (
                            <tr key={row.date}>
                              <td><strong>{`Tháng ${row.date.split('-')[1]}/${row.date.split('-')[0]}`}</strong></td>
                              <td><strong style={{ color: '#da291c' }}>{formatVnd(row.amount)}</strong></td>
                              <td>{row.orders} đơn</td>
                              <td><strong>{formatVnd(row.orders > 0 ? row.amount / row.orders : 0)}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <span className="sm-muted">
                  {viewMode === 'daily' ? 'Chưa có dữ liệu doanh thu theo ngày' : 'Chưa có dữ liệu doanh thu theo tháng'}
                </span>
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

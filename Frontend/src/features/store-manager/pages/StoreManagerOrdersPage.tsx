import { useMemo, useState } from 'react';
import { StoreManagerPageHeading } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import type { BranchOrder, BranchOrderStatus } from '../types';
import { formatDateTime, formatVnd, orderStatusBadge, orderStatusLabel } from '../utils';

export function StoreManagerOrdersPage() {
  const orders = useStoreManagerStore((state) => state.orders);
  const employees = useStoreManagerStore((state) => state.employees);
  const cancelOrder = useStoreManagerStore((state) => state.cancelOrder);
  const loading = useStoreManagerStore((state) => state.loading);

  const [date, setDate] = useState('');
  const [status, setStatus] = useState('all');
  const [handler, setHandler] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<BranchOrder | null>(null);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesDate = !date || order.orderDate === date;
    const matchesStatus = status === 'all' || order.status === status;
    const matchesHandler = handler === 'all' || order.handledBy === handler;
    return matchesDate && matchesStatus && matchesHandler;
  }), [orders, date, status, handler]);

  const handleCancel = async (order: BranchOrder) => {
    if (order.status === 'completed') {
      window.alert('Không được hủy đơn đã hoàn tất.');
      return;
    }
    const success = await cancelOrder(order.id);
    if (success) {
      setSelectedOrder((prev) => prev?.id === order.id ? { ...prev, status: 'cancelled' } : prev);
    }
  };

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Branch orders"
        title="Quản lý đơn hàng chi nhánh"
        description="Theo dõi lịch sử đơn hàng của chi nhánh, lọc theo ngày, trạng thái và nhân viên xử lý. Các thao tác hủy/điều chỉnh chỉ áp dụng trong phạm vi cho phép."
      />

      <div className="sm-grid sm-grid--two">
        <section className="sm-card">
          <div className="sm-toolbar">
            <div className="sm-filter-row">
              <input className="sm-input" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              <select className="sm-select" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="all">Tất cả trạng thái</option>
                {(['new', 'preparing', 'ready', 'delivering', 'completed', 'cancelled'] as BranchOrderStatus[]).map((item) => (
                  <option key={item} value={item}>{orderStatusLabel(item)}</option>
                ))}
              </select>
              <select className="sm-select" value={handler} onChange={(event) => setHandler(event.target.value)}>
                <option value="all">Tất cả nhân viên</option>
                {employees.map((employee) => <option key={employee.id} value={employee.fullName}>{employee.fullName}</option>)}
              </select>
              <button className="sm-btn sm-btn--secondary" type="button" onClick={() => { setDate(''); setStatus('all'); setHandler('all'); }}>Xóa lọc</button>
            </div>
            <span className="sm-badge sm-badge--gray">{filteredOrders.length} đơn</span>
          </div>

          {loading.orders ? (
            <p className="sm-muted" style={{ padding: 16 }}>Đang tải...</p>
          ) : (
            <div className="sm-table-wrap">
              <table className="sm-table">
                <thead>
                  <tr>
                    <th>Đơn hàng</th>
                    <th>Khách</th>
                    <th>Nhân viên</th>
                    <th>Trạng thái</th>
                    <th>Tổng tiền</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.code}</strong><br /><span className="sm-muted">{formatDateTime(order.createdAt)}</span><br /><span className="sm-muted">{order.type}</span></td>
                      <td>{order.customerName}</td>
                      <td>{order.handledBy}</td>
                      <td><span className={orderStatusBadge(order.status)}>{orderStatusLabel(order.status)}</span></td>
                      <td><strong>{formatVnd(order.total)}</strong></td>
                      <td>
                        <div className="sm-filter-row">
                          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => setSelectedOrder(order)}>Chi tiết</button>
                          <button className="sm-btn sm-btn--danger" type="button" disabled={order.status === 'completed' || order.status === 'cancelled'} onClick={() => handleCancel(order)}>Hủy</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <OrderDetailPanel order={selectedOrder} onCancel={selectedOrder ? () => handleCancel(selectedOrder) : undefined} />
      </div>
    </div>
  );
}

function OrderDetailPanel({ order, onCancel }: { order: BranchOrder | null; onCancel?: () => void }) {
  if (!order) {
    return (
      <section className="sm-card">
        <p className="sm-muted">Chọn một đơn hàng để xem chi tiết.</p>
      </section>
    );
  }

  return (
    <section className="sm-card">
      <div className="sm-toolbar">
        <div>
          <p className="sm-eyebrow">Order detail</p>
          <h2 style={{ margin: 0 }}>{order.code}</h2>
        </div>
        <span className={orderStatusBadge(order.status)}>{orderStatusLabel(order.status)}</span>
      </div>

      <div className="sm-list">
        <div className="sm-list-item">
          <p className="sm-list-item__title">Thông tin đơn</p>
          <p className="sm-list-item__meta">
            Khách hàng: <strong>{order.customerName}</strong><br />
            Nhân viên xử lý: <strong>{order.handledBy}</strong><br />
            Thời gian: {formatDateTime(order.createdAt)}<br />
            Loại đơn: {order.type}
          </p>
        </div>

        <div className="sm-list-item">
          <p className="sm-list-item__title">Món trong đơn</p>
          {order.items.map((item) => (
            <p className="sm-list-item__meta" key={`${item.name}-${item.quantity}`}>
              {item.name} × {item.quantity} — {formatVnd(item.price * item.quantity)}
            </p>
          ))}
        </div>

        <div className="sm-list-item">
          <p className="sm-list-item__title">Thanh toán</p>
          <p className="sm-list-item__meta">
            Tạm tính: {formatVnd(order.subtotal)}<br />
            Giảm giá: {formatVnd(order.discount)}<br />
            <strong>Tổng thanh toán: {formatVnd(order.total)}</strong>
          </p>
        </div>

        {order.note && (
          <div className="sm-list-item">
            <p className="sm-list-item__title">Ghi chú</p>
            <p className="sm-list-item__meta">{order.note}</p>
          </div>
        )}
      </div>

      <div className="sm-filter-row" style={{ marginTop: 16 }}>
        <button className="sm-btn sm-btn--warning" type="button" disabled={order.status === 'completed' || order.status === 'cancelled'} onClick={() => window.alert('Mock: mở form điều chỉnh đơn trong phạm vi cho phép.')}>Điều chỉnh đơn</button>
        <button className="sm-btn sm-btn--danger" type="button" disabled={order.status === 'completed' || order.status === 'cancelled'} onClick={onCancel}>Hủy đơn</button>
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { StoreManagerPageHeading } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import type { CustomerFeedback } from '../types';
import { feedbackStatusBadge, feedbackStatusLabel, formatDateTime } from '../utils';

export function StoreManagerCustomersPage() {
  const customers = useStoreManagerStore((state) => state.customers);
  const feedbacks = useStoreManagerStore((state) => state.feedbacks);
  const updateFeedbackStatus = useStoreManagerStore((state) => state.updateFeedbackStatus);

  const [keyword, setKeyword] = useState('');
  const [rating, setRating] = useState('all');
  const [feedbackStatus, setFeedbackStatus] = useState('all');
  const [feedbackDate, setFeedbackDate] = useState('');

  const filteredCustomers = useMemo(() => customers.filter((customer) => [customer.fullName, customer.email, customer.phone]
    .join(' ')
    .toLowerCase()
    .includes(keyword.toLowerCase())), [customers, keyword]);

  const filteredFeedbacks = useMemo(() => feedbacks.filter((feedback) => {
    const matchesRating = rating === 'all' || feedback.rating === Number(rating);
    const matchesStatus = feedbackStatus === 'all' || feedback.status === feedbackStatus;
    const matchesDate = !feedbackDate || feedback.createdAt.slice(0, 10) === feedbackDate;
    return matchesRating && matchesStatus && matchesDate;
  }), [feedbacks, rating, feedbackStatus, feedbackDate]);

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Customer care"
        title="Chăm sóc khách hàng"
        description="Quản lý danh sách khách hàng phát sinh tại chi nhánh, trạng thái tài khoản online, điểm tích lũy và phản hồi cần xử lý."
      />

      <div className="sm-grid sm-grid--two">
        <section className="sm-card">
          <div className="sm-toolbar">
            <div>
              <p className="sm-eyebrow">Customers</p>
              <h2 style={{ margin: 0 }}>Danh sách khách hàng</h2>
            </div>
            <input className="sm-input" placeholder="Tìm tên, email, SĐT..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </div>

          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Khách hàng</th>
                  <th>Liên hệ</th>
                  <th>Tài khoản online</th>
                  <th>Điểm</th>
                  <th>Lần mua gần nhất</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td><strong>{customer.fullName}</strong></td>
                    <td>{customer.phone}<br /><span className="sm-muted">{customer.email}</span></td>
                    <td><span className={customer.hasOnlineAccount ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--gray'}>{customer.hasOnlineAccount ? 'Đã đăng ký' : 'Chưa đăng ký'}</span></td>
                    <td><strong>{customer.loyaltyPoints}</strong></td>
                    <td><span className="sm-muted">{formatDateTime(customer.lastOrderAt)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="sm-card">
          <div className="sm-toolbar">
            <div>
              <p className="sm-eyebrow">Feedback</p>
              <h2 style={{ margin: 0 }}>Phản hồi khách hàng</h2>
            </div>
          </div>

          <div className="sm-filter-row" style={{ marginBottom: 14 }}>
            <input className="sm-input" type="date" value={feedbackDate} onChange={(event) => setFeedbackDate(event.target.value)} />
            <select className="sm-select" value={rating} onChange={(event) => setRating(event.target.value)}>
              <option value="all">Tất cả đánh giá</option>
              <option value="5">5 sao</option>
              <option value="4">4 sao</option>
              <option value="3">3 sao</option>
              <option value="2">2 sao</option>
              <option value="1">1 sao</option>
            </select>
            <select className="sm-select" value={feedbackStatus} onChange={(event) => setFeedbackStatus(event.target.value)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="new">Mới</option>
              <option value="processing">Đang xử lý</option>
              <option value="resolved">Đã xử lý</option>
            </select>
          </div>

          <div className="sm-list">
            {filteredFeedbacks.map((feedback) => (
              <div className="sm-list-item" key={feedback.id}>
                <div className="sm-toolbar" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="sm-list-item__title">{feedback.customerName} • {'★'.repeat(feedback.rating)}</p>
                    <p className="sm-list-item__meta">{formatDateTime(feedback.createdAt)}</p>
                  </div>
                  <span className={feedbackStatusBadge(feedback.status)}>{feedbackStatusLabel(feedback.status)}</span>
                </div>
                <p className="sm-list-item__meta">{feedback.content}</p>
                <select className="sm-select" value={feedback.status} onChange={(event) => updateFeedbackStatus(feedback.id, event.target.value as CustomerFeedback['status'])} style={{ marginTop: 10 }}>
                  <option value="new">Mới</option>
                  <option value="processing">Đang xử lý</option>
                  <option value="resolved">Đã xử lý</option>
                </select>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

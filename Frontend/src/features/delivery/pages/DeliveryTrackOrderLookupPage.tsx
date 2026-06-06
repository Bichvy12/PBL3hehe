import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDeliveryPublicOrderLookup, useDeliveryStore } from '../store/deliveryStore';

/*
  TRACK ORDER PUBLIC:
  - Không import ảnh.
  - Không dùng themify icon.
  - Lookup bằng mã đơn + số điện thoại để khách public vào được tracking page mà không cần My Account.
*/

export function DeliveryTrackOrderLookupPage() {
  const navigate = useNavigate();
  const [orderCode, setOrderCode] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [message, setMessage] = useState('');
  const trackOrder = useDeliveryStore((state) => state.trackOrder);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderCode.trim() || !contactNumber.trim()) {
      setMessage('Vui lòng nhập cả mã đơn và số điện thoại.');
      return;
    }

    const order = await trackOrder(orderCode.trim(), contactNumber.trim());
    if (order) {
      navigate(`/delivery/order/tracking/${order.code}`);
      return;
    }

    const localOrder = getDeliveryPublicOrderLookup(useDeliveryStore.getState(), orderCode.trim(), contactNumber.trim());
    if (!localOrder) {
      setMessage('Không tìm thấy đơn hàng phù hợp. Hãy kiểm tra lại mã đơn hoặc số điện thoại.');
      return;
    }

    navigate(`/delivery/order/tracking/${localOrder.code}`);
  };

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <section className="delivery-track-lookup-card">
          <p className="delivery-page-shell__eyebrow">Track My Order</p>
          <h1>Track your order without signing in</h1>
          <p>
            Nhập đúng mã đơn và số điện thoại để xem timeline và trạng thái đơn hàng của bạn.
          </p>

          <form className="delivery-register-form delivery-register-form--compact" onSubmit={handleSubmit}>
            <div className="delivery-register-grid">
              <label className="delivery-form__field">
                <span>Order Code</span>
                <input value={orderCode} onChange={(event) => setOrderCode(event.target.value.toUpperCase())} placeholder="Ví dụ: DLV260604120000" />
              </label>

              <label className="delivery-form__field">
                <span>Phone Number</span>
                <input value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} placeholder="Ví dụ: 0905123456" />
              </label>
            </div>

            {message ? <p className="delivery-form__error">{message}</p> : null}

            <div className="delivery-support-actions">
              <button type="submit" className="delivery-primary-button">Track Order</button>
              <button type="button" className="delivery-secondary-button" onClick={() => { setOrderCode(''); setContactNumber(''); setMessage(''); }}>Reset</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDeliveryPublicOrderLookup, useDeliveryStore } from '../store/deliveryStore';

/*
  TRANG GUEST ORDER:
  - Không import ảnh.
  - Không dùng themify icon.
  - Mục đích của page này là hỗ trợ khách không đăng nhập tra cứu đơn và điều hướng đúng về sign in / register.
*/

export function DeliveryGuestOrderPage() {
  const navigate = useNavigate();
  const openSignInModal = useDeliveryStore((state) => state.openSignInModal);
  const [orderCode, setOrderCode] = useState('ORD-1001');
  const [contactNumber, setContactNumber] = useState('0905123001');
  const [message, setMessage] = useState('');

  const handleLookup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const order = getDeliveryPublicOrderLookup(useDeliveryStore.getState(), orderCode, contactNumber);
    if (!order) {
      setMessage('Không tìm thấy đơn phù hợp với mã đơn và số điện thoại này.');
      return;
    }

    navigate(`/delivery/order/tracking/${order.code}`);
  };

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-account-content__header">
          <div>
            <p className="delivery-page-shell__eyebrow">Guest Order</p>
            <h1>Support for guest orders</h1>
            <p className="delivery-placeholder-page__description">
              Trang này dành cho khách chưa đăng nhập nhưng vẫn cần tra cứu hoặc kiểm tra trạng thái đơn. Vì business rule hiện tại yêu cầu đăng nhập mới checkout, page này tập trung vào support và lookup.
            </p>
          </div>
        </div>

        <div className="delivery-support-grid">
          <section className="delivery-summary-card">
            <p className="delivery-summary-card__label">Lookup order</p>
            <h3>Find an existing order</h3>
            <form className="delivery-register-form delivery-register-form--compact" onSubmit={handleLookup}>
              <label className="delivery-form__field">
                <span>Order Code</span>
                <input value={orderCode} onChange={(event) => setOrderCode(event.target.value.toUpperCase())} placeholder="ORD-1001" />
              </label>
              <label className="delivery-form__field">
                <span>Contact Number</span>
                <input value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} placeholder="0905 123 001" />
              </label>
              {message ? <p className="delivery-form__error">{message}</p> : null}
              <button type="submit" className="delivery-primary-button">Track Order</button>
            </form>
          </section>

          <section className="delivery-summary-card">
            <p className="delivery-summary-card__label">Need to place a new order?</p>
            <h3>Start the proper flow</h3>
            <p>
              Muốn đặt món mới thì flow chuẩn vẫn là: <strong>Sign in → chọn địa chỉ → chọn món → checkout</strong>.
              Mi có thể mở sign in modal ngay hoặc tạo account mới trước.
            </p>
            <div className="delivery-support-actions">
              <button type="button" className="delivery-primary-button" onClick={() => openSignInModal('/delivery/home')}>Sign In</button>
              <Link className="delivery-secondary-button" to="/delivery/register">Create Account</Link>
              <Link className="delivery-secondary-button" to="/delivery/menu">Public Menu</Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

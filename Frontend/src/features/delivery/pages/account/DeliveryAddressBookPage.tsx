import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { DeliveryAccountSidebar } from '../../components/account/DeliveryAccountSidebar';
import {
  getDeliveryCurrentUser,
  getDeliveryUserAddresses,
  useDeliveryStore,
} from '../../store/deliveryStore';

export function DeliveryAddressBookPage() {
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const addresses = useDeliveryStore(getDeliveryUserAddresses);
  const setDefaultAddress = useDeliveryStore((state) => state.setDefaultAddress);
  const deleteAddress = useDeliveryStore((state) => state.deleteAddress);
  const [message, setMessage] = useState('');

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container delivery-account-layout">
        <DeliveryAccountSidebar />

        <section className="delivery-account-content">
          <div className="delivery-account-content__header">
            <div>
              <p className="delivery-page-shell__eyebrow">My Account</p>
              <h1>Address Book</h1>
            </div>
            <Link className="delivery-primary-button" to="/delivery/account/address-book/new">Add New Address</Link>
          </div>

          {message ? <p className="delivery-register-submit__message">{message}</p> : null}

          {addresses.length === 0 ? (
            <section className="delivery-empty-state">
              <h3>Chưa có địa chỉ giao hàng nào.</h3>
              <p>Muốn đi tiếp luồng order, mi cần tạo ít nhất một địa chỉ mặc định.</p>
              <Link className="delivery-primary-button" to="/delivery/account/address-book/new">Create first address</Link>
            </section>
          ) : (
            <div className="delivery-address-list">
              {addresses.map((address) => (
                <article key={address.id} className="delivery-address-card">
                  <div>
                    <h3>{address.label}{address.isDefault ? ' • Default' : ''}</h3>
                    <p>{address.houseNumber} {address.street}, {address.ward}, {address.city}</p>
                    <p>{address.buildingName ? `${address.buildingName}, ` : ''}Floor {address.floorLevel} • {address.roomOrCompany}</p>
                    <p>ETA {address.estimatedDeliveryTime}</p>
                  </div>
                  <div className="delivery-address-card__actions">
                    {!address.isDefault ? (
                      <button type="button" className="delivery-link-button" onClick={() => {
                        setDefaultAddress(address.id);
                        setMessage('Đã cập nhật địa chỉ mặc định.');
                      }}>
                        Set as default
                      </button>
                    ) : null}
                    <Link className="delivery-secondary-button" to={`/delivery/account/address-book/${address.id}/edit`}>
                      Edit Address
                    </Link>
                    <button
                      type="button"
                      className="delivery-link-button delivery-link-button--danger"
                      onClick={async () => {
                        const result = await deleteAddress(address.id);
                        setMessage(result.message);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { DeliveryAccountSidebar } from '../../components/account/DeliveryAccountSidebar';
import { getDeliveryCurrentUser, getDeliveryUserAddresses, useDeliveryStore } from '../../store/deliveryStore';

const instructionInvalidPattern = /[<>]/;

export function DeliveryAddressFormPage() {
  const navigate = useNavigate();
  const { addressId } = useParams();
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const addresses = useDeliveryStore(getDeliveryUserAddresses);
  const addAddress = useDeliveryStore((state) => state.addAddress);
  const updateAddress = useDeliveryStore((state) => state.updateAddress);
  const setDefaultAddress = useDeliveryStore((state) => state.setDefaultAddress);

  const editingAddress = useMemo(
    () => addresses.find((address) => address.id === addressId) ?? null,
    [addressId, addresses],
  );

  const [form, setForm] = useState({
    label: editingAddress?.label ?? 'Home',
    city: editingAddress?.city ?? 'Đà Nẵng',
    ward: editingAddress?.ward ?? '',
    street: editingAddress?.street ?? '',
    houseNumber: editingAddress?.houseNumber ?? '',
    buildingName: editingAddress?.buildingName ?? '',
    block: editingAddress?.block ?? '',
    floorLevel: editingAddress?.floorLevel ?? '',
    roomOrCompany: editingAddress?.roomOrCompany ?? '',
    deliveryInstructions: editingAddress?.deliveryInstructions ?? '',
  });
  const [error, setError] = useState('');

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.city || !form.ward || !form.street || !form.houseNumber || !form.floorLevel || !form.roomOrCompany) {
      setError('Hãy nhập đủ các field bắt buộc: City, Ward, Street, House/Street Number, Floor/Level, Room Number / Company Name.');
      return;
    }

    if (instructionInvalidPattern.test(form.deliveryInstructions)) {
      setError('Delivery instructions không được chứa ký tự đặc biệt như < hoặc >.');
      return;
    }
    const payload = {
      ...form,
      label: editingAddress?.label ?? 'Địa chỉ giao hàng',
      city: 'Đà Nẵng',
    };
    const savedAddress = editingAddress
      ? await updateAddress(editingAddress.id, payload)
      : await addAddress(payload);

    if (!savedAddress) {
      setError('Không thể lưu địa chỉ.');
      return;
    }

    if (!editingAddress) {
      setDefaultAddress(savedAddress.id);
    }

    navigate('/delivery/account/address-book');
  };

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container delivery-account-layout">
        <DeliveryAccountSidebar />

        <section className="delivery-account-content">
          <div className="delivery-account-content__header">
            <div>
              <p className="delivery-page-shell__eyebrow">My Account</p>
              <h1>{editingAddress ? 'Edit Address' : 'Add New Address'}</h1>
            </div>
          </div>

          <div className="delivery-address-form-shell">
            <div className="delivery-address-form-shell__heading">Delivery Address</div>
            <form className="delivery-address-form" onSubmit={handleSubmit}>
              <div className="delivery-address-form__grid">
                <label className="delivery-form__field">
                <span>* City</span>
                <input value="Đà Nẵng" disabled className="delivery-form__input--disabled" />
                </label>
                <label className="delivery-form__field">
  <span>* Ward</span>
  <select
  value={form.ward}
  onChange={(event) => handleChange('ward', event.target.value)}
  required
>
  <option value="" disabled>
    phường
  </option>
  <option value="Hải Châu">Hải Châu</option>
  <option value="Hòa Cường">Hòa Cường</option>
  <option value="Thanh Khê">Thanh Khê</option>
  <option value="An Khê">An Khê</option>
  <option value="Liên Chiểu">Liên Chiểu</option>
  <option value="Hòa Khánh">Hòa Khánh</option>
  <option value="Hòa Xuân">Hòa Xuân</option>
</select>
</label>
                <label className="delivery-form__field">
                  <span>* Street</span>
                  <input value={form.street} onChange={(event) => handleChange('street', event.target.value)} />
                </label>
                <label className="delivery-form__field">
                  <span>* House / Street Number</span>
                  <input value={form.houseNumber} onChange={(event) => handleChange('houseNumber', event.target.value)} />
                </label>
                <label className="delivery-form__field">
                  <span>Building Name</span>
                  <input value={form.buildingName} onChange={(event) => handleChange('buildingName', event.target.value)} />
                </label>
                <label className="delivery-form__field">
                  <span>Block</span>
                  <input value={form.block} onChange={(event) => handleChange('block', event.target.value)} />
                </label>
                <label className="delivery-form__field">
                  <span>* Floor / Level</span>
                  <input value={form.floorLevel} onChange={(event) => handleChange('floorLevel', event.target.value)} />
                </label>
                <label className="delivery-form__field">
                  <span>* Room Number / Company Name</span>
                  <input value={form.roomOrCompany} onChange={(event) => handleChange('roomOrCompany', event.target.value)} />
                </label>
              </div>

              <label className="delivery-form__field delivery-form__field--full">
                <span>Delivery Instructions to Rider</span>
                <textarea
                  rows={5}
                  value={form.deliveryInstructions}
                  onChange={(event) => handleChange('deliveryInstructions', event.target.value)}
                  placeholder="Eg. Next to An Phu Supermarket, D2."
                />
              </label>

              <p className="delivery-address-form__hint">Please note that certain special characters such as &lt; and &gt; are not allowed.</p>
              {error ? <p className="delivery-form__error">{error}</p> : null}

              <div className="delivery-address-form__actions">
                <button type="submit" className="delivery-primary-button">Save Address</button>
                <Link className="delivery-link-button" to="/delivery/account/address-book">Back</Link>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

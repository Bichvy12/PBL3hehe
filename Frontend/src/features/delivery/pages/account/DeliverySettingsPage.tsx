import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { DeliveryAccountSidebar } from '../../components/account/DeliveryAccountSidebar';
import { getDeliveryCurrentUser, useDeliveryStore } from '../../store/deliveryStore';

export function DeliverySettingsPage() {
  const currentUser = useDeliveryStore(getDeliveryCurrentUser);
  const updateProfile = useDeliveryStore((state) => state.updateProfile);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState(() => ({
    firstName: currentUser?.firstName ?? '',
    lastName: currentUser?.lastName ?? '',
    contactNumber: currentUser?.contactNumber ?? '',
    marketingEmail: currentUser?.marketingPreferences.email ?? false,
    marketingSms: currentUser?.marketingPreferences.sms ?? false,
    loyalty: currentUser?.marketingPreferences.loyalty ?? false,
  }));

  if (!currentUser) {
    return <Navigate to="/delivery" replace />;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required.';
    if (form.contactNumber.replace(/\D/g, '').length !== 10) nextErrors.contactNumber = 'Số điện thoại phải có đúng 10 số.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result = updateProfile(form);
    setMessage(result.message);
  };

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container delivery-account-layout">
        <DeliveryAccountSidebar />
        <section className="delivery-account-content">
          <div className="delivery-account-content__header">
            <div>
              <p className="delivery-page-shell__eyebrow">My Account</p>
              <h1>Account Settings</h1>
            </div>
          </div>

          <form className="delivery-settings-form" onSubmit={handleSubmit}>
            <div className="delivery-settings-grid">
              <div className="delivery-summary-card">
                <p className="delivery-summary-card__label">Profile</p>
                <div className="delivery-register-grid">
                  <label className="delivery-form__field">
                    <span>First Name</span>
                    <input value={form.firstName} onChange={(event) => setForm((prev) => ({ ...prev, firstName: event.target.value }))} />
                    {errors.firstName ? <small className="delivery-form__error">{errors.firstName}</small> : null}
                  </label>
                  <label className="delivery-form__field">
                    <span>Last Name</span>
                    <input value={form.lastName} onChange={(event) => setForm((prev) => ({ ...prev, lastName: event.target.value }))} />
                    {errors.lastName ? <small className="delivery-form__error">{errors.lastName}</small> : null}
                  </label>
                  <label className="delivery-form__field delivery-register-grid__wide">
                    <span>Email</span>
                    <input value={currentUser.email} disabled />
                  </label>
                  <label className="delivery-form__field delivery-register-grid__wide">
                    <span>Contact Number</span>
                    <input value={form.contactNumber} onChange={(event) => setForm((prev) => ({ ...prev, contactNumber: event.target.value }))} />
                    {errors.contactNumber ? <small className="delivery-form__error">{errors.contactNumber}</small> : null}
                  </label>
                </div>
              </div>
              <div className="delivery-summary-card">
                <p className="delivery-summary-card__label">Preferences</p>
                <div className="delivery-register-consent">
                  <label className="delivery-check-row">
                    <input type="checkbox" checked={form.marketingEmail} onChange={(event) => setForm((prev) => ({ ...prev, marketingEmail: event.target.checked }))} />
                    <span>Email marketing</span>
                  </label>
                  <label className="delivery-check-row">
                    <input type="checkbox" checked={form.marketingSms} onChange={(event) => setForm((prev) => ({ ...prev, marketingSms: event.target.checked }))} />
                    <span>SMS marketing</span>
                  </label>
                  <label className="delivery-check-row">
                    <input type="checkbox" checked={form.loyalty} onChange={(event) => setForm((prev) => ({ ...prev, loyalty: event.target.checked }))} />
                    <span>Loyalty program</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="delivery-register-submit delivery-register-submit--inline">
              {message ? <p className="delivery-register-submit__message">{message}</p> : null}
              <button type="submit" className="delivery-primary-button">Save changes</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

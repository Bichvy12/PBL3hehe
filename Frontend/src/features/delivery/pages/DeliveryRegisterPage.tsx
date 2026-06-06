import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDeliveryStore } from '../store/deliveryStore';
import axiosClient from '../../../api/axiosClient';

/*
  BƯỚC 4 - REGISTER PAGE
  - Không import ảnh trong file này.
  - Không dùng themify icon ở trang này.
  - UI dùng hoàn toàn layout + CSS thuần của project hiện tại để tránh thêm dependency mới.
*/

interface RegisterFormState {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  contactNumber: string;
  marketingEmail: boolean;
  marketingSms: boolean;
  loyalty: boolean;
  acceptedTerms: boolean;
}

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,128}$/;
const createVerificationCode = () => String(Math.floor(100000 + Math.random() * 900000));

export function DeliveryRegisterPage() {
  const navigate = useNavigate();
  const registerAccount = useDeliveryStore((state) => state.registerAccount);
  const currentUserId = useDeliveryStore((state) => state.currentCustomerId);

  useEffect(() => {
    if (currentUserId) {
      navigate('/delivery/home');
    }
  }, [currentUserId, navigate]);

  const [form, setForm] = useState<RegisterFormState>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    contactNumber: '',
    marketingEmail: false,
    marketingSms: false,
    loyalty: true,
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormState, string>>>({});
  const [submitMessage, setSubmitMessage] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const passwordHint = useMemo(
    () => 'Mật khẩu phải từ 6 đến 128 ký tự, có ít nhất 1 chữ hoa, 1 chữ thường và 1 số.',
    [],
  );

  const setField = <K extends keyof RegisterFormState>(field: K, value: RegisterFormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitMessage('');
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof RegisterFormState, string>> = {};

    if (!form.email.trim()) nextErrors.email = 'Email là bắt buộc.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Email chưa đúng định dạng.';

    if (!form.password) nextErrors.password = 'Password là bắt buộc.';
    else if (!passwordRule.test(form.password)) nextErrors.password = passwordHint;

    if (!form.confirmPassword) nextErrors.confirmPassword = 'Confirm password là bắt buộc.';
    else if (form.confirmPassword !== form.password) nextErrors.confirmPassword = 'Confirm password chưa khớp với password.';

    if (!form.firstName.trim()) nextErrors.firstName = 'First name là bắt buộc.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name là bắt buộc.';

    const normalizedPhone = form.contactNumber.replace(/\D/g, '');
    if (!normalizedPhone) nextErrors.contactNumber = 'Contact number là bắt buộc.';
    else if (normalizedPhone.length !== 10) nextErrors.contactNumber = 'Số điện thoại phải có đúng 10 số.';

    if (!form.acceptedTerms) nextErrors.acceptedTerms = 'Mi phải xác nhận đủ 16 tuổi và đồng ý điều khoản.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setIsRegistering(true);
    setSubmitMessage('Đang tạo tài khoản...');
    try {
      const result = await registerAccount({
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        contactNumber: form.contactNumber,
        marketingEmail: form.marketingEmail,
        marketingSms: form.marketingSms,
        loyalty: form.loyalty,
      });

      setSubmitMessage(result.message);
      if (result.ok) {
        navigate('/delivery/account/address-book/new');
      }
    } catch (error: any) {
      setSubmitMessage(error.response?.data?.message || 'Không thể kết nối với server.');
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <div className="delivery-register-hero">
          <div>
            <p className="delivery-page-shell__eyebrow">Create Account</p>
            <h1 className="delivery-register-hero__title">Create your VNL FastFood account</h1>
            {currentUserId ? (
              <p className="delivery-register-hero__text">
                Hiện mi đã đăng nhập, nhưng vẫn có thể tạo account demo mới để test.
              </p>
            ) : null}
          </div>

          <div className="delivery-register-hero__aside">
            <div className="delivery-register-hero__actions" style={{ display: 'flex', flexDirection: 'row', width: '100%', gap: '8px', marginTop: 0 }}>
              <Link className="delivery-secondary-button" to="/delivery" style={{ flex: 1, padding: '0 4px', minWidth: 0, whiteSpace: 'nowrap', fontSize: '0.85rem' }}>Về trang chủ</Link>
              <Link className="delivery-primary-button" to="/delivery/menu" style={{ flex: 1, padding: '0 4px', minWidth: 0, whiteSpace: 'nowrap', fontSize: '0.85rem' }}>Xem public menu</Link>
            </div>
          </div>
        </div>

        <form className="delivery-register-form" onSubmit={handleSubmit} noValidate>
          <section className="delivery-register-section">
            <div className="delivery-register-section__header">
              <p className="delivery-summary-card__label">A. New Access to McDelivery</p>
              <h2>New Access to VNL FastFood</h2>
            </div>

            <div className="delivery-register-grid">
              <label className="delivery-form__field">
                <span>Email</span>
                <input type="email" value={form.email} onChange={(event) => setField('email', event.target.value)} placeholder="name@example.com" />
                {errors.email ? <small className="delivery-form__error">{errors.email}</small> : null}
              </label>

              <label className="delivery-form__field">
                <span>Password</span>
                <input type="password" value={form.password} onChange={(event) => setField('password', event.target.value)} placeholder="Create password" />
                <small className="delivery-register-help">{errors.password ?? passwordHint}</small>
              </label>

              <label className="delivery-form__field">
                <span>Confirm Password</span>
                <input type="password" value={form.confirmPassword} onChange={(event) => setField('confirmPassword', event.target.value)} placeholder="Re-enter password" />
                {errors.confirmPassword ? <small className="delivery-form__error">{errors.confirmPassword}</small> : null}
              </label>
            </div>
          </section>

          <section className="delivery-register-section">
            <div className="delivery-register-section__header">
              <p className="delivery-summary-card__label">B. About You</p>
              <h2>About You</h2>
            </div>

            <div className="delivery-register-grid">
              <label className="delivery-form__field">
                <span>First Name</span>
                <input value={form.firstName} onChange={(event) => setField('firstName', event.target.value)} placeholder="Lan" />
                {errors.firstName ? <small className="delivery-form__error">{errors.firstName}</small> : null}
              </label>

              <label className="delivery-form__field">
                <span>Last Name</span>
                <input value={form.lastName} onChange={(event) => setField('lastName', event.target.value)} placeholder="Nguyễn" />
                {errors.lastName ? <small className="delivery-form__error">{errors.lastName}</small> : null}
              </label>

              <label className="delivery-form__field delivery-register-grid__wide">
                <span>Contact Number</span>
                <input value={form.contactNumber} onChange={(event) => setField('contactNumber', event.target.value)} placeholder="0905 123 001" />
                {errors.contactNumber ? <small className="delivery-form__error">{errors.contactNumber}</small> : null}
              </label>
            </div>
          </section>

          <section className="delivery-register-section">
            <div className="delivery-register-section__header">
              <p className="delivery-summary-card__label">C. Terms and Consent</p>
              <h2>Terms and Consent</h2>
            </div>

            <div className="delivery-register-consent">
              <label className="delivery-check-row">
                <input type="checkbox" checked={form.loyalty} onChange={(event) => setField('loyalty', event.target.checked)} />
                <span>Tham gia loyalty program để lưu lịch sử và ưu đãi cá nhân.</span>
              </label>

              <label className="delivery-check-row delivery-check-row--required">
                <input type="checkbox" checked={form.acceptedTerms} onChange={(event) => setField('acceptedTerms', event.target.checked)} />
                <span>Tôi đủ 16 tuổi và đồng ý với Terms &amp; Conditions của VNL FastFood.</span>
              </label>
              {errors.acceptedTerms ? <small className="delivery-form__error">{errors.acceptedTerms}</small> : null}
            </div>
          </section>

          <div className="delivery-register-submit">
            {submitMessage ? <p className="delivery-register-submit__message">{submitMessage}</p> : null}
            <button type="submit" className="delivery-primary-button" disabled={isRegistering}>{isRegistering ? 'Đang đăng ký...' : 'Create Account'}</button>
          </div>
        </form>
      </div>
    </main>
  );
}

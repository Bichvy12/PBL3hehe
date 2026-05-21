import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDeliveryStore } from '../store/deliveryStore';

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,128}$/;
const createResetCode = () => String(Math.floor(100000 + Math.random() * 900000));

type ResetStep = 'email' | 'code' | 'done';

export function DeliveryForgotPasswordPage() {
  const navigate = useNavigate();
  const accounts = useDeliveryStore((state) => state.accounts);
  const resetPasswordWithEmail = useDeliveryStore((state) => state.resetPasswordWithEmail);

  const [step, setStep] = useState<ResetStep>('email');
  const [email, setEmail] = useState('lan.nguyen@example.com');
  const [code, setCode] = useState('');
  const [sentCode, setSentCode] = useState(createResetCode);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const maskedEmail = useMemo(() => {
    const [name, domain] = email.split('@');
    if (!name || !domain) return email;
    return `${name.slice(0, 2)}***@${domain}`;
  }, [email]);

  const setError = (value: string) => {
    setMessageType('error');
    setMessage(value);
  };

  const setSuccess = (value: string) => {
    setMessageType('success');
    setMessage(value);
  };

  const handleSendCode = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Vui lòng nhập đúng định dạng Gmail/Email đã đăng ký.');
      return;
    }

    const existedAccount = accounts.find((account) => account.email.toLowerCase() === normalizedEmail);
    if (!existedAccount) {
      setError('Email này chưa tồn tại trong hệ thống khách hàng VNL FastFood.');
      return;
    }

    const nextCode = createResetCode();
    setSentCode(nextCode);
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setStep('code');
    setSuccess(`Mã xác nhận đã được gửi đến ${maskedEmail}.`);
  };

  const handleResetPassword = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (code.trim() !== sentCode) {
      setError('Mã xác nhận chưa đúng. Vui lòng kiểm tra lại email và nhập đủ 6 số.');
      return;
    }

    if (!passwordRule.test(newPassword)) {
      setError('Mật khẩu mới phải từ 6 đến 128 ký tự, có ít nhất 1 chữ hoa, 1 chữ thường và 1 số.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới và xác nhận mật khẩu mới chưa khớp.');
      return;
    }

    const result = resetPasswordWithEmail(email, newPassword);
    setMessageType(result.ok ? 'success' : 'error');
    setMessage(result.message);
    if (result.ok) setStep('done');
  };

  return (
    <main className="delivery-page-shell delivery-forgot-page">
      <div className="delivery-page-shell__container">
        <section className="delivery-forgot-card">
          <div className="delivery-forgot-card__brand">
            <div className="delivery-forgot-card__mark">VNL</div>
            <div>
              <p className="delivery-page-shell__eyebrow">Account recovery</p>
              <h1>Forgot your password?</h1>
            </div>
          </div>

          <div className="delivery-forgot-card__grid">
            <aside className="delivery-forgot-card__visual">
              <div className="delivery-forgot-card__badge">Secure reset</div>
              <h2>Khôi phục tài khoản đặt món online</h2>
              <p>
                Nhập email đã đăng ký, nhận mã xác nhận, sau đó đặt lại mật khẩu mới cho tài khoản khách hàng VNL FastFood.
              </p>
              <ol>
                <li>Nhập email tài khoản</li>
                <li>Nhận mã xác nhận qua mail</li>
                <li>Nhập mật khẩu mới và xác nhận</li>
              </ol>
            </aside>

            <div className="delivery-forgot-card__body">
              {step === 'email' ? (
                <form className="delivery-register-form delivery-register-form--compact" onSubmit={handleSendCode}>
                  <div>
                    <h2>Nhập email đã đăng ký</h2>
                    <p className="delivery-forgot-card__text">Hệ thống sẽ gửi mã xác nhận 6 số đến email của bạn.</p>
                  </div>

                  <label className="delivery-form__field">
                    <span>Email / Gmail</span>
                    <input type="email" value={email} onChange={(event) => { setEmail(event.target.value); setMessage(''); }} placeholder="name@example.com" autoFocus />
                  </label>

                  {message ? <p className={`delivery-forgot-card__message delivery-forgot-card__message--${messageType}`}>{message}</p> : null}

                  <button className="delivery-primary-button" type="submit">Send reset code</button>
                  <Link className="delivery-secondary-button" to="/delivery">Back to Sign In</Link>
                </form>
              ) : null}

              {step === 'code' ? (
                <form className="delivery-register-form delivery-register-form--compact" onSubmit={handleResetPassword}>
                  <div>
                    <h2>Nhập mã và mật khẩu mới</h2>
                    <p className="delivery-forgot-card__text">Mã đã gửi đến <strong>{maskedEmail}</strong>. Trong bản demo, mã test hiển thị bên dưới để bạn kiểm thử flow.</p>
                  </div>

                  <label className="delivery-form__field">
                    <span>Verification Code</span>
                    <input className="delivery-forgot-card__code-input" value={code} onChange={(event) => { setCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setMessage(''); }} placeholder="------" inputMode="numeric" autoFocus />
                  </label>

                  <p className="delivery-forgot-card__demo-code">Demo code: <strong>{sentCode}</strong></p>

                  <label className="delivery-form__field">
                    <span>New Password</span>
                    <input type="password" value={newPassword} onChange={(event) => { setNewPassword(event.target.value); setMessage(''); }} placeholder="VnlFastfood2" />
                  </label>

                  <label className="delivery-form__field">
                    <span>Confirm New Password</span>
                    <input type="password" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setMessage(''); }} placeholder="Nhập lại mật khẩu mới" />
                  </label>

                  {message ? <p className={`delivery-forgot-card__message delivery-forgot-card__message--${messageType}`}>{message}</p> : null}

                  <div className="delivery-forgot-card__actions">
                    <button type="button" className="delivery-secondary-button" onClick={() => { setSentCode(createResetCode()); setSuccess(`Đã gửi lại mã mới đến ${maskedEmail}.`); }}>Resend Code</button>
                    <button className="delivery-primary-button" type="submit">Save New Password</button>
                  </div>
                </form>
              ) : null}

              {step === 'done' ? (
                <div className="delivery-forgot-card__done">
                  <div className="delivery-forgot-card__done-icon">✓</div>
                  <h2>Mật khẩu đã được thiết lập lại</h2>
                  <p>{message}</p>
                  <button className="delivery-primary-button" type="button" onClick={() => navigate('/delivery')}>Return to Sign In</button>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

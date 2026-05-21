import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeliveryStore } from '../../store/deliveryStore';

export function DeliverySignInModal() {
  const location = useLocation();
  const navigate = useNavigate();
  const signInModalOpen = useDeliveryStore((state) => state.signInModalOpen);
  const signInError = useDeliveryStore((state) => state.signInError);
  const signIn = useDeliveryStore((state) => state.signIn);
  const closeSignInModal = useDeliveryStore((state) => state.closeSignInModal);
  const clearSignInError = useDeliveryStore((state) => state.clearSignInError);
  const consumeSignInRedirectPath = useDeliveryStore((state) => state.consumeSignInRedirectPath);

  const [email, setEmail] = useState('lan.nguyen@example.com');
  const [password, setPassword] = useState('VnlFastfood1');
  const [rememberMe, setRememberMe] = useState(true);
  const [helperMessage, setHelperMessage] = useState('');

  useEffect(() => {
    if (!signInModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeSignInModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeSignInModal, signInModalOpen]);

  if (!signInModalOpen) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = signIn(email, password);
    if (!ok) return;

    const requestedPath = consumeSignInRedirectPath();
    const redirectTo = requestedPath
      ?? (location.pathname === '/delivery/menu'
        ? '/delivery/order/menu'
        : location.pathname.startsWith('/delivery/order') || location.pathname.startsWith('/delivery/account') || location.pathname === '/delivery/checkout'
          ? location.pathname
          : '/delivery/home');
    navigate(redirectTo);
  };

  return (
    <div className="delivery-modal" role="dialog" aria-modal="true" aria-labelledby="delivery-signin-title">
      <div className="delivery-modal__backdrop" onClick={closeSignInModal} />
      <div className="delivery-modal__panel">
        <button type="button" className="delivery-modal__close" onClick={closeSignInModal} aria-label="Close sign in modal">
          ✕
        </button>

        <p className="delivery-modal__eyebrow">Customer Sign In</p>
        <h2 id="delivery-signin-title" className="delivery-modal__title">Sign in to continue your order</h2>
        <p className="delivery-modal__text">
          Demo account: <strong>lan.nguyen@example.com</strong> hoặc <strong>0905123001</strong> / <strong>VnlFastfood1</strong>
        </p>

        <form className="delivery-modal__form" onSubmit={handleSubmit}>
          <label className="delivery-form__field">
            <span>Email / Phone</span>
            <input
              type="text"
              value={email}
              onChange={(event) => {
                clearSignInError();
                setHelperMessage('');
                setEmail(event.target.value);
              }}
              placeholder="Email hoặc số điện thoại"
            />
          </label>

          <label className="delivery-form__field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => {
                clearSignInError();
                setHelperMessage('');
                setPassword(event.target.value);
              }}
              placeholder="Password"
            />
          </label>

          <div className="delivery-modal__row">
            <label className="delivery-modal__remember">
              <input type="checkbox" checked={rememberMe} onChange={() => setRememberMe((value) => !value)} />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              className="delivery-link-button"
              onClick={() => { closeSignInModal(); navigate('/delivery/forgot-password'); }}
            >
              Forgot Password?
            </button>
          </div>

          {signInError ? <p className="delivery-form__error">{signInError}</p> : null}
          {!signInError && helperMessage ? <p className="delivery-checkout__note">{helperMessage}</p> : null}

          <button type="submit" className="delivery-primary-button">Sign In</button>
          <button
            type="button"
            className="delivery-secondary-button"
            onClick={() => {
              closeSignInModal();
              navigate('/delivery/register');
            }}
          >
            Create an Account
          </button>
        </form>
      </div>
    </div>
  );
}

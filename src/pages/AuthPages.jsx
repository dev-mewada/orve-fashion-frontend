import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  startRegisterUser,
  verifyRegisterOtp,
  clearAuthError,
} from '../redux/authSlice';
import { loadCart } from '../redux/cartSlice';
import { loadWishlist } from '../redux/wishlistSlice';
import { authApi } from '../services/endpoints';
import { addToast } from '../redux/uiSlice';
import SplitText from '../components/SplitText';
import OtpInput from '../components/OtpInput';
import './AuthPages.css';

function useCooldownTimer(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds]);

  return [seconds, setSeconds];
}

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    dispatch(clearAuthError());
    const res = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(res)) {
      await Promise.all([dispatch(loadCart()), dispatch(loadWishlist())]);
      dispatch(addToast({ message: `Welcome back, ${res.payload.name}.`, type: 'success' }));
      navigate(res.payload.role === 'admin' && redirect === '/account' ? '/admin' : redirect);
    }
  };

  return (
    <div className="orve-auth-wrap orve-container">
      <div className="orve-auth-card">
        <span className="orve-eyebrow">Client Access</span>
        <SplitText text="Sign In to ORVÉ" as="h1" className="orve-auth-card__title" />
        <p className="orve-auth-card__sub">
          Access your shopping bag, wishlist, saved addresses, and order archive.
        </p>

        {error && (
          <div className="orve-auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="orve-field">
            <label htmlFor="login-email" className="orve-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              className="orve-input"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div className="orve-field">
            <label htmlFor="login-password" className="orve-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              className="orve-input"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>

          <div className="orve-auth-card__links">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="orve-auth-card__footer">
          <span>New to ORVÉ?</span>
          <Link to={`/register${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>
            Create Client Account
          </Link>
        </div>
      </div>

      <div className="orve-auth-visual">
        <img src="/images/women-charcoal-trench.jpg" alt="ORVÉ Editorial Client Access" />
      </div>
    </div>
  );
}

export function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLocalError('');
    dispatch(clearAuthError());

    if (form.password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setLocalError('Password and confirm password do not match.');
      return;
    }

    const res = await dispatch(startRegisterUser(form));
    if (startRegisterUser.fulfilled.match(res)) {
      dispatch(
        addToast({
          message: 'Verification code sent to your email. Enter the 6-digit code to activate.',
          type: 'success',
        })
      );
      navigate(
        `/verify-email?email=${encodeURIComponent(res.payload.email)}&redirect=${encodeURIComponent(
          redirect
        )}`
      );
    }
  };

  return (
    <div className="orve-auth-wrap orve-container">
      <div className="orve-auth-card">
        <span className="orve-eyebrow">New Client</span>
        <SplitText text="Create Account" as="h1" className="orve-auth-card__title" />
        <p className="orve-auth-card__sub">
          Join the ORVÉ digital archive. We will verify your email with a 6-digit one-time code.
        </p>

        {(localError || error) && (
          <div className="orve-auth-error" role="alert">
            {localError || error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="orve-field">
            <label htmlFor="reg-name" className="orve-label">Full Name</label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              className="orve-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>

          <div className="orve-field">
            <label htmlFor="reg-email" className="orve-label">Email Address</label>
            <input
              id="reg-email"
              type="email"
              required
              className="orve-input"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div className="orve-field">
            <label htmlFor="reg-phone" className="orve-label">Phone (Optional)</label>
            <input
              id="reg-phone"
              type="tel"
              className="orve-input"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>

          <div className="orve-field">
            <label htmlFor="reg-password" className="orve-label">Password (min 8 chars)</label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              className="orve-input"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>

          <div className="orve-field">
            <label htmlFor="reg-confirm" className="orve-label">Confirm Password</label>
            <input
              id="reg-confirm"
              type="password"
              required
              minLength={8}
              className="orve-input"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            />
          </div>

          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Sending Verification Code...' : 'Continue & Verify Email'}
          </button>
        </form>

        <div className="orve-auth-card__footer">
          <span>Already registered?</span>
          <Link to={`/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>
            Sign In
          </Link>
        </div>
      </div>

      <div className="orve-auth-visual">
        <img src="/images/men-charcoal-jacket.jpg" alt="ORVÉ Editorial Registration" />
      </div>
    </div>
  );
}

export function RegistrationOtpPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const redirect = searchParams.get('redirect') || '/account';
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [resending, setResending] = useState(false);
  const [localError, setLocalError] = useState('');
  const [cooldown, setCooldown] = useCooldownTimer(initialEmail ? 60 : 0);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLocalError('');
    dispatch(clearAuthError());

    if (!/^\d{6}$/.test(otp)) {
      setLocalError('Please enter the 6-digit verification code.');
      return;
    }

    const res = await dispatch(verifyRegisterOtp({ email, otp }));
    if (verifyRegisterOtp.fulfilled.match(res)) {
      await Promise.all([dispatch(loadCart()), dispatch(loadWishlist())]);
      dispatch(addToast({ message: 'Email verified. Welcome to ORVÉ.', type: 'success' }));
      navigate(redirect);
    }
  };

  const handleResend = async () => {
    if (resending || cooldown > 0 || !email) return;
    setResending(true);
    setLocalError('');
    try {
      const res = await authApi.resendRegistrationOtp(email);
      setCooldown(res.resendCooldownSeconds || 60);
      dispatch(addToast({ message: res.message, type: 'success' }));
    } catch (err) {
      setLocalError(err.message);
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="orve-container" style={{ paddingBlock: '3.5rem', maxWidth: '580px' }}>
      <div className="orve-auth-card">
        <span className="orve-eyebrow">Email Verification</span>
        <SplitText text="Verify Your Email" as="h1" className="orve-auth-card__title" />
        <p className="orve-auth-card__sub">
          Enter the 6-digit verification code sent to <strong>{email || 'your email'}</strong>.
          Codes expire after 5 minutes.
        </p>

        {(localError || error) && (
          <div className="orve-auth-error" role="alert">
            {localError || error}
          </div>
        )}

        <form onSubmit={handleVerify}>
          {!initialEmail && (
            <div className="orve-field">
              <label htmlFor="verify-reg-email" className="orve-label">Email Address</label>
              <input
                id="verify-reg-email"
                type="email"
                required
                className="orve-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <label className="orve-label">6-Digit Verification Code</label>
          <OtpInput value={otp} onChange={setOtp} disabled={loading} idPrefix="reg-otp" />

          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Verifying Code...' : 'Verify & Activate Account'}
          </button>
        </form>

        <div className="orve-auth-card__footer">
          <button
            type="button"
            className="orve-btn orve-btn-outline"
            onClick={handleResend}
            disabled={resending || cooldown > 0 || !email}
          >
            {resending
              ? 'Sending...'
              : cooldown > 0
              ? `Resend Code (${cooldown}s)`
              : 'Resend Verification Code'}
          </button>
          <Link to="/register">Change Email</Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await authApi.forgotPassword({ email });
      dispatch(addToast({ message: res.message, type: 'info' }));
      navigate(`/forgot-password/verify?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (err) {
      setErrorMsg(err.message);
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="orve-container" style={{ paddingBlock: '3.5rem', maxWidth: '580px' }}>
      <div className="orve-auth-card">
        <span className="orve-eyebrow">Account Recovery</span>
        <SplitText text="Forgot Password" as="h1" className="orve-auth-card__title" />
        <p className="orve-auth-card__sub">
          Enter your registered email address. If an account exists, we will send a 6-digit
          password reset code valid for 5 minutes.
        </p>

        {errorMsg && (
          <div className="orve-auth-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleRequestReset}>
          <div className="orve-field">
            <label htmlFor="forgot-email" className="orve-label">Account Email</label>
            <input
              id="forgot-email"
              type="email"
              required
              className="orve-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Sending Code...' : 'Send Reset Code'}
          </button>
        </form>

        <div className="orve-auth-card__footer">
          <Link to="/login">Return to Sign In</Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordOtpPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cooldown, setCooldown] = useCooldownTimer(initialEmail ? 60 : 0);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (verifying) return;
    setErrorMsg('');

    if (!/^\d{6}$/.test(otp)) {
      setErrorMsg('Please enter the 6-digit verification code.');
      return;
    }

    setVerifying(true);
    try {
      const res = await authApi.verifyForgotPasswordOtp({ email, otp });
      dispatch(addToast({ message: res.message, type: 'success' }));
      navigate('/reset-password', {
        state: {
          resetToken: res.resetToken,
          email,
        },
      });
    } catch (err) {
      setErrorMsg(err.message);
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resending || cooldown > 0 || !email) return;
    setResending(true);
    setErrorMsg('');
    try {
      const res = await authApi.forgotPassword({ email });
      setCooldown(res.resendCooldownSeconds || 60);
      dispatch(addToast({ message: res.message, type: 'info' }));
    } catch (err) {
      setErrorMsg(err.message);
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="orve-container" style={{ paddingBlock: '3.5rem', maxWidth: '580px' }}>
      <div className="orve-auth-card">
        <span className="orve-eyebrow">Step 2 of 3</span>
        <SplitText text="Enter Reset Code" as="h1" className="orve-auth-card__title" />
        <p className="orve-auth-card__sub">
          Enter the 6-digit password reset code sent to <strong>{email || 'your email'}</strong>.
        </p>

        {errorMsg && (
          <div className="orve-auth-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleVerifyOtp}>
          {!initialEmail && (
            <div className="orve-field">
              <label htmlFor="fp-verify-email" className="orve-label">Account Email</label>
              <input
                id="fp-verify-email"
                type="email"
                required
                className="orve-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <label className="orve-label">6-Digit Verification Code</label>
          <OtpInput value={otp} onChange={setOtp} disabled={verifying} idPrefix="reset-otp" />

          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={verifying}
          >
            {verifying ? 'Verifying...' : 'Verify Reset Code'}
          </button>
        </form>

        <div className="orve-auth-card__footer">
          <button
            type="button"
            className="orve-btn orve-btn-outline"
            onClick={handleResend}
            disabled={resending || cooldown > 0 || !email}
          >
            {resending
              ? 'Sending...'
              : cooldown > 0
              ? `Resend Code (${cooldown}s)`
              : 'Resend Code'}
          </button>
          <Link to="/forgot-password">Change Email</Link>
        </div>
      </div>
    </div>
  );
}

export function NewPasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const resetToken = location.state?.resetToken || '';
  const email = location.state?.email || '';

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!resetToken) {
    return (
      <div className="orve-container" style={{ paddingBlock: '3.5rem', maxWidth: '580px' }}>
        <div className="orve-auth-card">
          <span className="orve-eyebrow">Authorization Required</span>
          <h1 className="orve-auth-card__title">Verify Code First</h1>
          <p className="orve-auth-card__sub">
            A verified one-time password reset code is required before setting a new password.
          </p>
          <Link to="/forgot-password" className="orve-btn orve-btn-primary">
            Start Password Recovery
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    if (form.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErrorMsg('Password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        resetToken,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      dispatch(addToast({ message: res.message, type: 'success' }));
      navigate('/login');
    } catch (err) {
      setErrorMsg(err.message);
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="orve-container" style={{ paddingBlock: '3.5rem', maxWidth: '580px' }}>
      <div className="orve-auth-card">
        <span className="orve-eyebrow">Step 3 of 3</span>
        <SplitText text="Set New Password" as="h1" className="orve-auth-card__title" />
        <p className="orve-auth-card__sub">
          Choose a new password{email ? ` for ${email}` : ''}. All previous login sessions will be
          invalidated.
        </p>

        {errorMsg && (
          <div className="orve-auth-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="orve-field">
            <label htmlFor="new-pass" className="orve-label">New Password (min 8 chars)</label>
            <input
              id="new-pass"
              type="password"
              required
              minLength={8}
              className="orve-input"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>

          <div className="orve-field">
            <label htmlFor="new-pass-confirm" className="orve-label">Confirm New Password</label>
            <input
              id="new-pass-confirm"
              type="password"
              required
              minLength={8}
              className="orve-input"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            />
          </div>

          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

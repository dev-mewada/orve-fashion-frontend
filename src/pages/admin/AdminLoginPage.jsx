import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, logoutUser, clearAuthError } from '../../redux/authSlice';
import { addToast } from '../../redux/uiSlice';
import { OrveMonogram, OrveWordmark } from '../../assets/BrandMarks';

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [roleError, setRoleError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setRoleError('');
    dispatch(clearAuthError());

    const res = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(res)) {
      if (res.payload.role !== 'admin') {
        await dispatch(logoutUser());
        setRoleError('Access denied: This account does not have administrator privileges.');
        return;
      }
      dispatch(addToast({ message: 'Authenticated to ORVÉ Atelier Console.', type: 'success' }));
      navigate('/admin');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--orve-navy)',
        color: 'var(--orve-cream)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: 'var(--orve-cream)',
          color: 'var(--orve-charcoal)',
          padding: '2.5rem',
          borderTop: '5px solid var(--orve-orange)',
          boxShadow: 'var(--shadow-editorial)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', color: 'var(--orve-navy)', marginBottom: '1.5rem' }}>
          <OrveMonogram size={30} />
          <OrveWordmark className="" />
        </div>

        <span className="orve-eyebrow">Protected Console</span>
        <h1 style={{ fontSize: '2.3rem', color: 'var(--orve-navy)', marginBlock: '0.5rem 0.5rem' }}>
          Admin Sign In
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Authorized ORVÉ studio personnel only. Role permissions are enforced server-side.
        </p>

        {(error || roleError) && (
          <div className="orve-auth-error" role="alert">
            {roleError || error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="orve-field">
            <label htmlFor="admin-email" className="orve-label">Administrator Email</label>
            <input
              id="admin-email"
              type="email"
              required
              className="orve-input"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="admin-pass" className="orve-label">Password</label>
            <input
              id="admin-pass"
              type="password"
              required
              className="orve-input"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>
          <button
            type="submit"
            className="orve-btn orve-btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Enter Atelier Console'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
          <Link to="/" style={{ color: 'var(--orve-navy)', textDecoration: 'underline' }}>
            Return to Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

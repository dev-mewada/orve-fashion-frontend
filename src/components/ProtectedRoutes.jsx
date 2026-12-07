import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

function AuthLoadingScreen() {
  return (
    <div
      className="orve-container"
      style={{ paddingBlock: '5rem', display: 'grid', gap: '1rem' }}
      aria-busy="true"
    >
      <div className="orve-skeleton" style={{ height: '32px', width: '240px' }} />
      <div className="orve-skeleton" style={{ height: '180px', width: '100%' }} />
    </div>
  );
}

export function CustomerProtectedRoute({ children }) {
  const { user, initialized } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized) return <AuthLoadingScreen />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export function AdminProtectedRoute({ children }) {
  const { user, initialized } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized) return <AuthLoadingScreen />;
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}

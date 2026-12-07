import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { OrveMonogram, OrveWordmark } from '../assets/BrandMarks';
import { logoutUser } from '../redux/authSlice';
import { clearCartLocal } from '../redux/cartSlice';
import { clearWishlistLocal } from '../redux/wishlistSlice';
import { addToast } from '../redux/uiSlice';
import ToastStack from '../components/ToastStack';
import './AdminLayout.css';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: DashboardOutlinedIcon, end: true },
  { to: '/admin/products', label: 'Products', icon: CheckroomOutlinedIcon },
  { to: '/admin/products/new', label: 'Add Product', icon: AddBoxOutlinedIcon },
  { to: '/admin/categories', label: 'Categories', icon: CategoryOutlinedIcon },
  { to: '/admin/inventory', label: 'Inventory', icon: Inventory2OutlinedIcon },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptLongOutlinedIcon },
  { to: '/admin/customers', label: 'Customers', icon: PeopleOutlineIcon },
  { to: '/admin/reviews', label: 'Reviews', icon: RateReviewOutlinedIcon },
  { to: '/admin/settings', label: 'Settings', icon: SettingsOutlinedIcon },
];

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearCartLocal());
    dispatch(clearWishlistLocal());
    dispatch(addToast({ message: 'Signed out of ORVÉ Atelier Admin.', type: 'info' }));
    navigate('/admin/login');
  };

  return (
    <div className="orve-admin-shell">
      <aside className={`orve-admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="orve-admin-sidebar__head">
          <Link to="/admin" className="orve-admin-sidebar__brand">
            <OrveMonogram size={28} />
            <div>
              <OrveWordmark color="#F3EBDD" className="orve-admin-sidebar__wordmark" />
              <span className="orve-admin-sidebar__tag">Atelier Console</span>
            </div>
          </Link>
          <button
            type="button"
            className="orve-admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="orve-admin-nav" aria-label="Admin navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `orve-admin-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                <Icon fontSize="small" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="orve-admin-sidebar__foot">
          <Link to="/" className="orve-admin-nav__link">
            <StorefrontOutlinedIcon fontSize="small" />
            <span>View Storefront</span>
          </Link>
          <button type="button" className="orve-admin-nav__link" onClick={handleLogout}>
            <LogoutIcon fontSize="small" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="orve-admin-main">
        <header className="orve-admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="orve-admin-topbar__menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
            >
              <MenuIcon />
            </button>
            <div>
              <span className="orve-eyebrow">ORVÉ Administration</span>
            </div>
          </div>

          <div className="orve-admin-topbar__user">
            <span>{user?.name}</span>
            <small>{user?.email}</small>
          </div>
        </header>

        <div className="orve-admin-content">
          <Outlet />
        </div>
      </div>

      <ToastStack />
    </div>
  );
}

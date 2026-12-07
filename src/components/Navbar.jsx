import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { OrveMonogram, OrveWordmark } from '../assets/BrandMarks';
import { setMobileMenuOpen, setSearchOpen } from '../redux/uiSlice';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/shop', label: 'Shop All' },
  { to: '/women', label: 'Women' },
  { to: '/men', label: 'Men' },
  { to: '/kids', label: 'Kids' },
  { to: '/accessories', label: 'Accessories' },
  { to: '/about', label: 'About ORVÉ' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const { itemCount } = useSelector((state) => state.cart);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { mobileMenuOpen, searchOpen } = useSelector((state) => state.ui);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    dispatch(setMobileMenuOpen(false));
    dispatch(setSearchOpen(false));
  }, [location.pathname, dispatch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    dispatch(setSearchOpen(false));
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <header className={`orve-nav-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="orve-container orve-nav">
        <div className="orve-nav__left">
          <button
            type="button"
            className="orve-nav__icon-btn orve-nav__menu-trigger"
            onClick={() => dispatch(setMobileMenuOpen(!mobileMenuOpen))}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <Link to="/" className="orve-nav__brand" aria-label="ORVÉ Home">
            <OrveMonogram size={28} />
            <OrveWordmark className="orve-nav__wordmark" />
          </Link>
        </div>

        <nav className="orve-nav__links" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `orve-nav__link ${isActive ? 'is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="orve-nav__actions">
          <button
            type="button"
            className="orve-nav__icon-btn"
            onClick={() => dispatch(setSearchOpen(!searchOpen))}
            aria-label="Search collection"
            aria-expanded={searchOpen}
          >
            <SearchIcon fontSize="small" />
          </button>

          <Link to="/wishlist" className="orve-nav__icon-btn" aria-label="Wishlist">
            <FavoriteBorderIcon fontSize="small" />
            {wishlistItems.length > 0 && (
              <span className="orve-nav__badge">{wishlistItems.length}</span>
            )}
          </Link>

          <Link to="/cart" className="orve-nav__icon-btn" aria-label="Shopping Bag">
            <ShoppingBagOutlinedIcon fontSize="small" />
            {itemCount > 0 && (
              <motion.span
                key={itemCount}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="orve-nav__badge orve-nav__badge--orange"
              >
                {itemCount}
              </motion.span>
            )}
          </Link>

          <Link
            to={user ? '/account' : '/login'}
            className="orve-nav__account-link"
            aria-label={user ? 'My Account' : 'Sign In'}
          >
            <PersonOutlineIcon fontSize="small" />
            <span className="orve-nav__account-label">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </Link>

          {user?.role === 'admin' && (
            <Link to="/admin" className="orve-nav__admin-pill">
              Admin
            </Link>
          )}
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="orve-search-bar"
          >
            <form onSubmit={handleSearchSubmit} className="orve-container orve-search-bar__form">
              <SearchIcon fontSize="small" style={{ color: 'var(--orve-navy)' }} />
              <label htmlFor="orve-global-search" className="sr-only">
                Search ORVÉ garments and accessories
              </label>
              <input
                id="orve-global-search"
                type="search"
                className="orve-search-bar__input"
                placeholder="Search coats, draped silk, calfskin totes, SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
              <button type="submit" className="orve-btn orve-btn-primary">
                Search <ArrowForwardIcon fontSize="small" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.26 }}
            className="orve-mobile-menu"
            aria-label="Mobile navigation"
          >
            <div className="orve-container orve-mobile-menu__inner">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `orve-mobile-menu__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="orve-mobile-menu__footer">
                <Link to={user ? '/account' : '/login'} className="orve-btn orve-btn-primary">
                  {user ? 'My Account' : 'Sign In / Register'}
                </Link>
                <Link to="/orders" className="orve-btn orve-btn-outline">
                  My Orders
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

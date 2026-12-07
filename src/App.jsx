import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSession } from './redux/authSlice';
import { loadCart } from './redux/cartSlice';
import { loadWishlist } from './redux/wishlistSlice';

import LogoLoader from './components/LogoLoader';
import CustomerLayout from './layouts/CustomerLayout';
import { CustomerProtectedRoute, AdminProtectedRoute } from './components/ProtectedRoutes';
import HomePage from './pages/HomePage';

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));

const ShopAllPage = lazy(() =>
  import('./pages/CatalogPages').then((m) => ({ default: m.ShopAllPage }))
);
const WomenPage = lazy(() =>
  import('./pages/CatalogPages').then((m) => ({ default: m.WomenPage }))
);
const MenPage = lazy(() =>
  import('./pages/CatalogPages').then((m) => ({ default: m.MenPage }))
);
const KidsPage = lazy(() =>
  import('./pages/CatalogPages').then((m) => ({ default: m.KidsPage }))
);
const AccessoriesPage = lazy(() =>
  import('./pages/CatalogPages').then((m) => ({ default: m.AccessoriesPage }))
);
const SearchResultsPage = lazy(() =>
  import('./pages/CatalogPages').then((m) => ({ default: m.SearchResultsPage }))
);

const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));

const LoginPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage }))
);
const RegistrationOtpPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.RegistrationOtpPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ForgotPasswordOtpPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.ForgotPasswordOtpPage }))
);
const NewPasswordPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.NewPasswordPage }))
);

const MyOrdersPage = lazy(() =>
  import('./pages/OrdersPages').then((m) => ({ default: m.MyOrdersPage }))
);
const OrderDetailsPage = lazy(() =>
  import('./pages/OrdersPages').then((m) => ({ default: m.OrderDetailsPage }))
);

const AboutPage = lazy(() =>
  import('./pages/EditorialPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/EditorialPages').then((m) => ({ default: m.ContactPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/EditorialPages').then((m) => ({ default: m.NotFoundPage }))
);

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminInventoryPage = lazy(() => import('./pages/admin/AdminInventoryPage'));
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPages').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminOrderDetailsPage = lazy(() =>
  import('./pages/admin/AdminOrdersPages').then((m) => ({ default: m.AdminOrderDetailsPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminCommunityPages').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./pages/admin/AdminCommunityPages').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminCommunityPages').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteFallback() {
  return (
    <div
      className="orve-container"
      style={{ paddingBlock: '4.5rem', display: 'grid', gap: '1.25rem' }}
      aria-busy="true"
    >
      <div className="orve-skeleton" style={{ height: '32px', width: '220px' }} />
      <div className="orve-skeleton" style={{ height: '280px', width: '100%' }} />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Customer Storefront */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopAllPage />} />
          <Route path="/women" element={<WomenPage />} />
          <Route path="/men" element={<MenPage />} />
          <Route path="/kids" element={<KidsPage />} />
          <Route path="/accessories" element={<AccessoriesPage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<RegistrationOtpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/forgot-password/verify" element={<ForgotPasswordOtpPage />} />
          <Route path="/reset-password" element={<NewPasswordPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route
            path="/checkout"
            element={
              <CustomerProtectedRoute>
                <CheckoutPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <CustomerProtectedRoute>
                <AccountPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <CustomerProtectedRoute>
                <MyOrdersPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <CustomerProtectedRoute>
                <OrderDetailsPage />
              </CustomerProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Console */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/new" element={<AdminProductFormPage />} />
          <Route path="products/:id/edit" element={<AdminProductFormPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="orders/:id" element={<AdminOrderDetailsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const { initialized, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchSession());
  }, [dispatch]);

  useEffect(() => {
    if (initialized && user) {
      dispatch(loadCart());
      dispatch(loadWishlist());
    }
  }, [initialized, user, dispatch]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <LogoLoader />
      <AppRoutes />
    </BrowserRouter>
  );
}

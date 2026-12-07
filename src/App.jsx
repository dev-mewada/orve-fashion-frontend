import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSession } from './redux/authSlice';
import { loadCart } from './redux/cartSlice';
import { loadWishlist } from './redux/wishlistSlice';

import LogoLoader from './components/LogoLoader';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import { CustomerProtectedRoute, AdminProtectedRoute } from './components/ProtectedRoutes';

import HomePage from './pages/HomePage';
import {
  ShopAllPage,
  WomenPage,
  MenPage,
  KidsPage,
  AccessoriesPage,
  SearchResultsPage,
} from './pages/CatalogPages';
import ProductDetailsPage from './pages/ProductDetailsPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import {
  LoginPage,
  RegisterPage,
  RegistrationOtpPage,
  ForgotPasswordPage,
  ForgotPasswordOtpPage,
  NewPasswordPage,
} from './pages/AuthPages';
import AccountPage from './pages/AccountPage';
import { MyOrdersPage, OrderDetailsPage } from './pages/OrdersPages';
import { AboutPage, ContactPage, NotFoundPage } from './pages/EditorialPages';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import { AdminOrdersPage, AdminOrderDetailsPage } from './pages/admin/AdminOrdersPages';
import {
  AdminCustomersPage,
  AdminReviewsPage,
  AdminSettingsPage,
} from './pages/admin/AdminCommunityPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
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
  );
}

export default function App() {
  const dispatch = useDispatch();
  const initialized = useSelector((state) => state.auth.initialized);

  useEffect(() => {
    dispatch(fetchSession());
  }, [dispatch]);

  useEffect(() => {
    if (initialized) {
      dispatch(loadCart());
      dispatch(loadWishlist());
    }
  }, [initialized, dispatch]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <LogoLoader />
      <AppRoutes />
    </BrowserRouter>
  );
}

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './redux/authSlice';
import cartReducer from './redux/cartSlice';
import wishlistReducer from './redux/wishlistSlice';
import uiReducer from './redux/uiSlice';
import ProductCard from './components/ProductCard';
import AuthRequiredModal from './components/AuthRequiredModal';
import CartPage from './pages/CartPage';
import { RegistrationOtpPage, ForgotPasswordOtpPage } from './pages/AuthPages';
import { AppRoutes } from './App';
import { resolveApiBaseUrl } from './services/api';
import { cartApi } from './services/endpoints';

function createTestStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      cart: cartReducer,
      wishlist: wishlistReducer,
      ui: uiReducer,
    },
    preloadedState,
  });
}

const sampleProduct = {
  id: 1,
  name: 'Solstice Architectural Wool Trench',
  slug: 'solstice-architectural-wool-trench',
  categoryName: 'Women',
  price: 1480,
  stock: 5,
  sizes: ['S', 'M'],
  colors: [{ name: 'Deep Navy', hex: '#102C50' }],
  primaryImage: '/images/hero-runway.jpg',
  isNewArrival: true,
};

describe('ORVÉ Frontend Storefront, Auth Guard & Email OTP UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('Guest can browse HomePage without being redirected to login', () => {
    const store = createTestStore({
      auth: { user: null, initialized: true, loading: false, error: null },
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('heading', { name: /BEYOND THE ORDINARY\./i })).toBeInTheDocument();
  });

  it('Guest clicking Add to Cart or Wishlist opens AuthRequiredModal and does not persist guest cart', () => {
    const store = createTestStore({
      auth: { user: null, initialized: true, loading: false, error: null },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductCard product={sampleProduct} />
          <AuthRequiredModal />
        </MemoryRouter>
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Quick Add/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Sign In to Continue/i })).toBeInTheDocument();
    expect(store.getState().cart.itemCount).toBe(0);
    expect(localStorage.getItem('orve_guest_cart_v1')).toBeNull();
  });

  it('Authenticated customer clicking Quick Add dispatches cart API and updates bag count', async () => {
    vi.spyOn(cartApi, 'addItem').mockResolvedValueOnce({
      items: [
        {
          id: 10,
          productId: 1,
          name: sampleProduct.name,
          quantity: 1,
          price: 1480,
          lineTotal: 1480,
          stock: 5,
        },
      ],
      subtotal: 1480,
      itemCount: 1,
    });

    const store = createTestStore({
      auth: {
        user: { id: 7, name: 'Claire', email: 'claire@example.com', role: 'customer', email_verified: true },
        initialized: true,
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductCard product={sampleProduct} />
        </MemoryRouter>
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Quick Add/i }));
    await waitFor(() => {
      expect(store.getState().cart.itemCount).toBe(1);
    });
    expect(store.getState().cart.subtotal).toBe(1480);
  });

  it('CartPage requires authentication for guests', () => {
    const store = createTestStore({
      auth: { user: null, initialized: true, loading: false, error: null },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <CartPage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/Sign in to access your shopping bag\./i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sign In/i })).toBeInTheDocument();
  });

  it('Registration and Password Reset OTP pages render 6-digit OTP inputs and resend cooldown', () => {
    const store = createTestStore({
      auth: { user: null, initialized: true, loading: false, error: null },
    });

    const { unmount } = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/verify-email?email=ada@example.com']}>
          <RegistrationOtpPage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('heading', { name: /Verify Your Email/i })).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
    expect(screen.getByRole('button', { name: /Resend Code \(60s\)/i })).toBeDisabled();
    unmount();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/forgot-password/verify?email=ada@example.com']}>
          <ForgotPasswordOtpPage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('heading', { name: /Enter Reset Code/i })).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
  });

  it('Protects /admin routes from non-admin customer users', () => {
    const store = createTestStore({
      auth: {
        user: { id: 2, name: 'Client User', email: 'client@example.com', role: 'customer' },
        initialized: true,
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('heading', { name: /BEYOND THE ORDINARY\./i })).toBeInTheDocument();
  });

  it('Resolves production API base URL cleanly without localhost', () => {
    expect(
      resolveApiBaseUrl({ VITE_API_BASE_URL: 'https://orve-fashion-backend.onrender.com' })
    ).toBe('https://orve-fashion-backend.onrender.com/api');
    expect(
      resolveApiBaseUrl({ VITE_API_URL: 'https://orve-fashion-backend.onrender.com/api/' })
    ).toBe('https://orve-fashion-backend.onrender.com/api');
    expect(resolveApiBaseUrl({ PROD: true })).toBe(
      'https://orve-fashion-backend.onrender.com/api'
    );
  });
});

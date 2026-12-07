import axios from 'axios';

const DEFAULT_PROD_API_URL = 'https://orve-fashion-backend.onrender.com/api';
const DEFAULT_DEV_API_URL = 'http://localhost:5000/api';

export function resolveApiBaseUrl(envVars = import.meta.env) {
  const raw = (
    envVars?.VITE_API_BASE_URL ||
    envVars?.VITE_API_URL ||
    (envVars?.PROD ? DEFAULT_PROD_API_URL : DEFAULT_DEV_API_URL)
  ).trim();
  const clean = raw.replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

let inMemoryCsrfToken = null;

export function setMemoryCsrfToken(token) {
  if (token) {
    inMemoryCsrfToken = token;
  }
}

function readCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[2]) : null;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (!['get', 'head', 'options'].includes(method)) {
    const csrfToken = readCookie('orve_csrf') || inMemoryCsrfToken;
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response.data?.csrfToken) {
      setMemoryCsrfToken(response.data.csrfToken);
    }
    return response;
  },
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to complete request. Please try again.';
    const normalized = new Error(message);
    normalized.status = error.response?.status || 500;
    normalized.code = error.response?.data?.code || 'REQUEST_FAILED';
    normalized.details = error.response?.data?.details || null;
    return Promise.reject(normalized);
  }
);

export async function ensureCsrfToken() {
  const existing = readCookie('orve_csrf') || inMemoryCsrfToken;
  if (existing) return existing;
  try {
    const res = await api.get('/auth/csrf');
    if (res.data?.csrfToken) {
      setMemoryCsrfToken(res.data.csrfToken);
      return res.data.csrfToken;
    }
  } catch {
    // Ignore when backend is offline during static render
  }
  return null;
}

export default api;

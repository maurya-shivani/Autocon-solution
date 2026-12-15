import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
export const TOKEN_KEY = 'autocon_admin_token';

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired or invalid token on an admin call logs the admin out.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLogin && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('autocon:logout'));
    }
    return Promise.reject(err);
  }
);

export function errorMessage(err) {
  if (err?.response?.data?.errors) {
    return Object.values(err.response.data.errors).join(' ');
  }
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ERR_NETWORK' || err?.code === 'ECONNABORTED') {
    return 'Cannot reach the server. Please check that the API is running and try again.';
  }
  return err?.message || 'Something went wrong.';
}

/** Splits "a, b\nc" into ["a","b","c"]. */
export const toList = (text) =>
  String(text || '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

export default api;

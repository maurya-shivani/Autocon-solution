import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { TOKEN_KEY } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [admin, setAdmin] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setAdmin(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }, []);

  // Verify a stored token on load; the API interceptor fires this event on any 401.
  useEffect(() => {
    const onForcedLogout = () => logout();
    window.addEventListener('autocon:logout', onForcedLogout);
    if (token && !admin) {
      api
        .get('/auth/me')
        .then((res) => setAdmin(res.data.admin))
        .catch(() => {});
    }
    return () => window.removeEventListener('autocon:logout', onForcedLogout);
  }, [token, admin, logout]);

  const value = useMemo(() => ({ token, admin, login, logout, isAuthed: Boolean(token) }), [token, admin, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

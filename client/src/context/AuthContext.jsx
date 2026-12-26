import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/authApi.js';
import { UNAUTHORIZED_EVENT } from '../services/apiClient.js';

// One session for everyone (customers, moderators, administrators). The token lives in sessionStorage.
const STORAGE_KEY = 'voltex.token';
const STAFF_ROLES = ['ADMIN', 'MODERATOR'];
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(token ? 'loading' : 'anonymous');

  const clear = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
    setStatus('anonymous');
  }, []);

  const start = useCallback((res) => {
    sessionStorage.setItem(STORAGE_KEY, res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    setStatus('authenticated');
    return res.data.user;
  }, []);

  // Validate a stored token on load: the server decides whether it is still valid.
  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    authApi
      .me(token)
      .then((res) => {
        if (!active) return;
        setUser(res.data.user);
        setStatus('authenticated');
      })
      .catch(() => {
        if (active) clear();
      });
    return () => {
      active = false;
    };
  }, [token, clear]);

  // Any 401 from a protected request ends the session.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, clear);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clear);
  }, [clear]);

  const login = useCallback(async (email, password) => start(await authApi.login(email, password)), [start]);
  const register = useCallback(async (values) => start(await authApi.register(values)), [start]);

  const value = useMemo(
    () => ({
      token,
      user,
      status,
      isStaff: STAFF_ROLES.includes(user?.role),
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout: clear,
    }),
    [token, user, status, login, register, clear]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

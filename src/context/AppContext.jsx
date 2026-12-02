import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { BRAND_CONFIG } from '../config/brand';

const AppContext = createContext(null);

const STORAGE_AUTH_KEY = `${BRAND_CONFIG.storagePrefix}authenticated`;
const STORAGE_USER_KEY = `${BRAND_CONFIG.storagePrefix}user`;

export function AppProvider({ children }) {
  // Default to authenticated = true so anyone opening the template sees the full dashboard immediately,
  // while still supporting Sign Out -> Login Page -> Sign In showcase!
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_AUTH_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [currentAdminUser, setCurrentAdminUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : BRAND_CONFIG.demoAdmin;
    } catch {
      return BRAND_CONFIG.demoAdmin;
    }
  });

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toastInput) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const normalized =
      typeof toastInput === 'string'
        ? { title: toastInput, type: 'info' }
        : { type: 'info', ...toastInput };

    setToasts((prev) => [...prev.slice(-3), { id, ...normalized }]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loginAdmin = useCallback((user = BRAND_CONFIG.demoAdmin) => {
    const merged = { ...BRAND_CONFIG.demoAdmin, ...user };
    setCurrentAdminUser(merged);
    setIsAuthenticated(true);
    try {
      sessionStorage.setItem(STORAGE_AUTH_KEY, 'true');
      sessionStorage.setItem(STORAGE_USER_KEY, JSON.stringify(merged));
    } catch {}
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAuthenticated(false);
    try {
      sessionStorage.setItem(STORAGE_AUTH_KEY, 'false');
    } catch {}
  }, []);

  const updateAdminUser = useCallback((patch) => {
    setCurrentAdminUser((prev) => {
      const next = { ...(prev || BRAND_CONFIG.demoAdmin), ...patch };
      try {
        sessionStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated,
      currentAdminUser,
      toasts,
      addToast,
      removeToast,
      loginAdmin,
      logoutAdmin,
      updateAdminUser,
    }),
    [
      isAuthenticated,
      currentAdminUser,
      toasts,
      addToast,
      removeToast,
      loginAdmin,
      logoutAdmin,
      updateAdminUser,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

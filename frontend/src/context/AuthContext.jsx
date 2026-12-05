import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/authService.js';
import { getConfig } from '../services/itemService.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState({ categories: [], contact: {} });

  useEffect(() => {
    getConfig().then(setConfig).catch(() => {});
    auth.me().then((d) => setUser(d.user)).catch(() => {}).finally(() => setReady(true));
    const expired = () => setUser(null);
    window.addEventListener('auth-expired', expired);
    return () => window.removeEventListener('auth-expired', expired);
  }, []);

  const login = async (values) => setUser((await auth.login(values)).user);
  const register = async (values) => setUser((await auth.register(values)).user);
  const logout = async () => {
    await auth.logout().catch(() => {});
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, ready, config, login, register, logout }}>{children}</AuthContext.Provider>;
}

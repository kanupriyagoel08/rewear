import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('rw_token')) return setReady(true);
    api.get('/auth/me').then(setUser).catch(() => localStorage.removeItem('rw_token')).finally(() => setReady(true));
  }, []);

  const login = (token, u) => { localStorage.setItem('rw_token', token); setUser(u); };
  const logout = () => { localStorage.removeItem('rw_token'); setUser(null); };
  const toggleWish = async (id) => {
    const wishlist = await api.post('/auth/wishlist/' + id);
    setUser((u) => ({ ...u, wishlist }));
  };

  return <Ctx.Provider value={{ user, ready, login, logout, toggleWish }}>{children}</Ctx.Provider>;
}

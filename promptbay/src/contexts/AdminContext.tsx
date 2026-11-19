import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { adminSignInAPI, clearAdminSession, getAdminSession } from '../services/api.js';

interface AdminUser { id: string; username: string; role: 'admin' | 'superadmin' }
interface AdminContextType { admin: AdminUser | null; isAuthenticated: boolean; isLoading: boolean; login: (username: string, password: string) => Promise<void>; logout: () => void }
const AdminContext = createContext<AdminContextType | undefined>(undefined);
export function useAdmin() { const context = useContext(AdminContext); if (!context) throw new Error('useAdmin must be used within AdminProvider'); return context; }

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    localStorage.removeItem('promptbay-admin');
    if (!localStorage.getItem('promptbay-admin-token')) { setIsLoading(false); return; }
    getAdminSession().then(({ admin: current }) => setAdmin(current)).catch(() => clearAdminSession()).finally(() => setIsLoading(false));
  }, []);
  const login = async (username: string, password: string) => { const result = await adminSignInAPI(username, password); setAdmin({ id: result.admin.username, ...result.admin }); };
  const logout = () => { setAdmin(null); clearAdminSession(); };
  return <AdminContext.Provider value={{ admin, isAuthenticated: !!admin, isLoading, login, logout }}>{children}</AdminContext.Provider>;
}

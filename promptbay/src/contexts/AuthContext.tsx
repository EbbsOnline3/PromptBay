import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { getCurrentUser, signInAPI, signUpAPI, updateProfileAPI } from '../services/api.js';

interface User { id: string; name: string; email: string }
interface AuthContextType {
  user: User | null; isAuthenticated: boolean; isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  updateProfile: (name: string, email: string, currentPassword: string) => Promise<void>;
  signOut: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

function migrateAnonymousData(userId: string) {
  for (const key of ['bible-characters', 'bible-locations', 'bible-props', 'prompt-history', 'video-projects']) {
    const value = localStorage.getItem(`anonymous-${key}`);
    if (value && !localStorage.getItem(`user-${userId}-${key}`)) localStorage.setItem(`user-${userId}-${key}`, value);
  }
  for (const key of ['story-form', 'image-form', 'flyer-form', 'video-single-form', 'logo-form']) {
    const value = localStorage.getItem(`anonymous-draft-${key}`);
    if (value && !localStorage.getItem(`user-${userId}-draft-${key}`)) localStorage.setItem(`user-${userId}-draft-${key}`, value);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    localStorage.removeItem('promptbay-users');
    localStorage.removeItem('promptbay-reset-tokens');
    localStorage.removeItem('promptbay-current-user');
    if (!localStorage.getItem('promptbay-session-token')) { setIsLoading(false); return; }
    getCurrentUser().then(({ user: current }) => setUser(current)).catch(() => localStorage.removeItem('promptbay-session-token')).finally(() => setIsLoading(false));
  }, []);
  const signIn = async (email: string, password: string) => {
    const result = await signInAPI(email, password);
    setUser(result.user);
  };
  const signUp = async (name: string, email: string, password: string) => {
    const result = await signUpAPI(name, email, password);
    migrateAnonymousData(result.user.id);
    setUser(result.user);
  };
  const updateProfile = async (name: string, email: string, currentPassword: string) => { const result = await updateProfileAPI(name, email, currentPassword); setUser(result.user); };
  const signOut = () => { setUser(null); localStorage.removeItem('promptbay-session-token'); };
  return <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, signIn, signUp, updateProfile, signOut }}>{children}</AuthContext.Provider>;
}

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface AppearanceSettings {
  fontSize: 'small' | 'medium' | 'large';
  reducedMotion: boolean;
  highContrast: boolean;
}

interface AppearanceContextType extends AppearanceSettings {
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setReducedMotion: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
}

const AppearanceContext = createContext<AppearanceContextType | undefined>(undefined);

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('useAppearance must be used within AppearanceProvider');
  return context;
}

function getStorageKey(userId: string | null, key: string): string {
  return userId ? `user-${userId}-settings-${key}` : `anonymous-settings-${key}`;
}

function loadSetting<T>(userId: string | null, key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(getStorageKey(userId, key));
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveSetting<T>(userId: string | null, key: string, value: T): void {
  localStorage.setItem(getStorageKey(userId, key), JSON.stringify(value));
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [fontSize, setFontSizeState] = useState<'small' | 'medium' | 'large'>(
    () => loadSetting(userId, 'font-size', 'medium')
  );
  const [reducedMotion, setReducedMotionState] = useState<boolean>(
    () => loadSetting(userId, 'reduced-motion', false)
  );
  const [highContrast, setHighContrastState] = useState<boolean>(
    () => loadSetting(userId, 'high-contrast', false)
  );

  // Apply font size to document
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-sm', 'text-base', 'text-lg');
    
    switch (fontSize) {
      case 'small':
        root.style.fontSize = '14px';
        break;
      case 'medium':
        root.style.fontSize = '16px';
        break;
      case 'large':
        root.style.fontSize = '18px';
        break;
    }
  }, [fontSize]);

  // Apply reduced motion
  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [reducedMotion]);

  // Apply high contrast
  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [highContrast]);

  // Reload settings when user changes
  useEffect(() => {
    setFontSizeState(loadSetting(userId, 'font-size', 'medium'));
    setReducedMotionState(loadSetting(userId, 'reduced-motion', false));
    setHighContrastState(loadSetting(userId, 'high-contrast', false));
  }, [userId]);

  const setFontSize = (size: 'small' | 'medium' | 'large') => {
    setFontSizeState(size);
    saveSetting(userId, 'font-size', size);
  };

  const setReducedMotion = (enabled: boolean) => {
    setReducedMotionState(enabled);
    saveSetting(userId, 'reduced-motion', enabled);
  };

  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
    saveSetting(userId, 'high-contrast', enabled);
  };

  return (
    <AppearanceContext.Provider
      value={{
        fontSize,
        reducedMotion,
        highContrast,
        setFontSize,
        setReducedMotion,
        setHighContrast,
      }}
    >
      {children}
    </AppearanceContext.Provider>
  );
}
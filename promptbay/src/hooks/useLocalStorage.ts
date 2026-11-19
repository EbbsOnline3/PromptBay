import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const { user } = useAuth();
  const userId = user?.id || null;
  const scopedKey = userId ? `user-${userId}-${key}` : `anonymous-${key}`;

  const initialValueRef = useRef(initialValue);
  const prevScopedKeyRef = useRef(scopedKey);

  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(scopedKey);
      return item ? JSON.parse(item) : initialValueRef.current;
    } catch {
      return initialValueRef.current;
    }
  });

  // Reload when user changes
  useEffect(() => {
    if (prevScopedKeyRef.current !== scopedKey) {
      prevScopedKeyRef.current = scopedKey;
      try {
        const item = window.localStorage.getItem(scopedKey);
        if (item) {
          setStoredValue(JSON.parse(item));
        } else {
          setStoredValue(initialValueRef.current);
        }
      } catch {
        setStoredValue(initialValueRef.current);
      }
    }
  }, [scopedKey]);

  // Save to localStorage when value changes
  const prevValueRef = useRef(storedValue);
  useEffect(() => {
    if (prevValueRef.current !== storedValue) {
      prevValueRef.current = storedValue;
      try {
        window.localStorage.setItem(scopedKey, JSON.stringify(storedValue));
      } catch (error) {
        console.error(`Error setting localStorage key "${scopedKey}":`, error);
      }
    }
  }, [scopedKey, storedValue]);

  return [storedValue, setStoredValue];
}

// ==================== API-BACKED HOOKS ====================

// For prompt history — uses API when user is signed in, localStorage when anonymous
export function usePromptHistory() {
  const { user } = useAuth();
  const [localHistory, setLocalHistory] = useLocalStorage<any[]>('prompt-history', []);
  const [remoteHistory, setRemoteHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRemote = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { fetchPrompts } = await import('../services/api.js');
      const data = await fetchPrompts(user.id);
      setRemoteHistory(data.prompts || []);
    } catch (err) {
      console.warn('Failed to fetch remote prompts, using local:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchRemote();
    }
  }, [user, fetchRemote]);

  const history = user ? remoteHistory : localHistory;

  const addItem = useCallback(async (item: any) => {
    if (user) {
      try {
        const { savePrompt } = await import('../services/api.js');
        await savePrompt(user.id, item.type, item.prompt);
        await fetchRemote();
      } catch {
        setLocalHistory(prev => [item, ...prev]);
      }
    } else {
      setLocalHistory(prev => [item, ...prev]);
    }
  }, [user, fetchRemote, setLocalHistory]);

  const removeItem = useCallback(async (id: string) => {
    if (user) {
      try {
        const { deletePromptAPI } = await import('../services/api.js');
        await deletePromptAPI(id);
        await fetchRemote();
      } catch {
        setLocalHistory(prev => prev.filter(item => item.id !== id));
      }
    } else {
      setLocalHistory(prev => prev.filter(item => item.id !== id));
    }
  }, [user, fetchRemote, setLocalHistory]);

  return { history, setHistory: user ? setRemoteHistory : setLocalHistory, addItem, removeItem, loading };
}
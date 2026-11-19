import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useAutoSave<T>(key: string, initialValue: T) {
  const { user } = useAuth();
  const scopedKey = user ? `user-${user.id}-draft-${key}` : `anonymous-draft-${key}`;

  // Stabilize initialValue
  const initialValueRef = useRef(initialValue);

  const [data, setData] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(scopedKey);
      return saved ? JSON.parse(saved) : initialValueRef.current;
    } catch {
      return initialValueRef.current;
    }
  });

  const [lastSaved, setLastSaved] = useState<Date | null>(() => {
    const saved = localStorage.getItem(`${scopedKey}-timestamp`);
    return saved ? new Date(saved) : null;
  });

  // Track previous scopedKey to detect actual changes
  const prevScopedKeyRef = useRef(scopedKey);

  // Re-load only when scopedKey actually changes
  useEffect(() => {
    if (prevScopedKeyRef.current !== scopedKey) {
      prevScopedKeyRef.current = scopedKey;

      try {
        const saved = localStorage.getItem(scopedKey);
        setData(saved ? JSON.parse(saved) : initialValueRef.current);
        const ts = localStorage.getItem(`${scopedKey}-timestamp`);
        setLastSaved(ts ? new Date(ts) : null);
      } catch {
        setData(initialValueRef.current);
        setLastSaved(null);
      }
    }
  }, [scopedKey]);

  // Auto-save to localStorage when data changes (debounced by 1 second)
  const prevDataRef = useRef(data);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (prevDataRef.current !== data) {
        prevDataRef.current = data;
        localStorage.setItem(scopedKey, JSON.stringify(data));
        const now = new Date();
        localStorage.setItem(`${scopedKey}-timestamp`, now.toISOString());
        setLastSaved(now);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [data, scopedKey]);

  const clearDraft = useCallback(() => {
    localStorage.removeItem(scopedKey);
    localStorage.removeItem(`${scopedKey}-timestamp`);
    setData(initialValueRef.current);
    setLastSaved(null);
  }, [scopedKey]);

  return { data, setData, lastSaved, clearDraft };
}
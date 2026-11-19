import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

interface ShortcutHandlers {
  onGenerate?: () => void;
  onSearch?: () => void;
}

export function useKeyboardShortcuts({ onGenerate, onSearch }: ShortcutHandlers = {}) {
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || 
                      target.tagName === 'TEXTAREA' || 
                      target.tagName === 'SELECT' ||
                      target.isContentEditable;

      // ==================== GLOBAL SHORTCUTS ====================
      
      // Ctrl/Cmd + D — Toggle dark mode
      if (isMod && e.key === 'd' && !isInput) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      // Ctrl/Cmd + K — Focus search or navigate
      if (isMod && e.key === 'k' && !isInput) {
        e.preventDefault();
        if (onSearch) {
          onSearch();
        } else {
          // Navigate to history with search focused
          navigate('/history');
          setTimeout(() => {
            const searchInput = document.querySelector<HTMLInputElement>('[data-search-input]');
            searchInput?.focus();
          }, 100);
        }
        return;
      }

      // ==================== GENERATOR SHORTCUTS ====================
      
      // Ctrl/Cmd + Enter — Generate prompt (only when not in an input)
      if (isMod && e.key === 'Enter') {
        e.preventDefault();
        if (onGenerate) {
          onGenerate();
        }
        return;
      }

      // ==================== NAVIGATION SHORTCUTS ====================
      
      // Ctrl/Cmd + 1-7 — Navigate to pages
      if (isMod && !isInput) {
        const pageMap: Record<string, string> = {
          '1': '/',
          '2': '/story',
          '3': '/image',
          '4': '/flyer',
          '5': '/video',
          '6': '/bible',
          '7': '/history',
        };

        if (pageMap[e.key]) {
          e.preventDefault();
          navigate(pageMap[e.key]);
          return;
        }
      }

      // Escape — Close modals (handled per component)
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, toggleTheme, onGenerate, onSearch]);
}
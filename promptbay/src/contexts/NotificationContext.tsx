import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from '../components/ui/Toast';

interface NotificationSettings {
  emailPrompts: boolean;
  emailUpdates: boolean;
  browserPush: boolean;
  soundEffects: boolean;
  weeklyDigest: boolean;
}

interface NotificationContextType extends NotificationSettings {
  setEmailPrompts: (enabled: boolean) => void;
  setEmailUpdates: (enabled: boolean) => void;
  setBrowserPush: (enabled: boolean) => Promise<void>;
  setSoundEffects: (enabled: boolean) => void;
  setWeeklyDigest: (enabled: boolean) => void;
  playSound: (type: 'generate' | 'copy' | 'delete' | 'success' | 'error') => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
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

// Sound effects using Web Audio API
const soundEffectConfigs = {
  generate: { frequency: 880, duration: 0.15, type: 'sine' as OscillatorType },
  copy: { frequency: 660, duration: 0.1, type: 'sine' as OscillatorType },
  delete: { frequency: 220, duration: 0.2, type: 'triangle' as OscillatorType },
  success: { frequency: 1000, duration: 0.1, type: 'sine' as OscillatorType },
  error: { frequency: 200, duration: 0.3, type: 'sawtooth' as OscillatorType },
};

function createSound(config: { frequency: number; duration: number; type: OscillatorType }) {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = config.type;
    oscillator.frequency.setValueAtTime(config.frequency, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + config.duration);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + config.duration);
  } catch {
    // Audio not supported — fail silently
  }
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const userId = user?.id || null;

  const [emailPrompts, setEmailPromptsState] = useState<boolean>(
    () => loadSetting(userId, 'notifications-email-prompts', true)
  );
  const [emailUpdates, setEmailUpdatesState] = useState<boolean>(
    () => loadSetting(userId, 'notifications-email-updates', false)
  );
  const [browserPush, setBrowserPushState] = useState<boolean>(
    () => loadSetting(userId, 'notifications-browser-push', true) && 'Notification' in window && Notification.permission === 'granted'
  );
  const [soundEffectsEnabled, setSoundEffectsState] = useState<boolean>(
    () => loadSetting(userId, 'notifications-sound-effects', true)
  );
  const [weeklyDigest, setWeeklyDigestState] = useState<boolean>(
    () => loadSetting(userId, 'notifications-weekly-digest', false)
  );

  // Reload settings when user changes
  useEffect(() => {
    setEmailPromptsState(loadSetting(userId, 'notifications-email-prompts', true));
    setEmailUpdatesState(loadSetting(userId, 'notifications-email-updates', false));
    setBrowserPushState(
      loadSetting(userId, 'notifications-browser-push', true) &&
        'Notification' in window &&
        Notification.permission === 'granted'
    );
    setSoundEffectsState(loadSetting(userId, 'notifications-sound-effects', true));
    setWeeklyDigestState(loadSetting(userId, 'notifications-weekly-digest', false));
  }, [userId]);

  const setEmailPrompts = (enabled: boolean) => {
    setEmailPromptsState(enabled);
    saveSetting(userId, 'notifications-email-prompts', enabled);
    if (enabled) {
      addToast('success', 'You will now receive email notifications for generated prompts.');
    } else {
      addToast('info', 'Email notifications for prompts turned off.');
    }
  };

  const setEmailUpdates = (enabled: boolean) => {
    setEmailUpdatesState(enabled);
    saveSetting(userId, 'notifications-email-updates', enabled);
    if (enabled) {
      addToast('success', 'You will now receive product updates and tips via email.');
    } else {
      addToast('info', 'Product update emails turned off.');
    }
  };

  const setBrowserPush = async (enabled: boolean) => {
    if (enabled) {
      if (!('Notification' in window)) {
        addToast('error', 'Your browser does not support push notifications.');
        return;
      }

      if (Notification.permission === 'denied') {
        addToast('error', 'Push notifications are blocked. Please enable them in your browser settings.');
        return;
      }

      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setBrowserPushState(true);
          saveSetting(userId, 'notifications-browser-push', true);
          addToast('success', 'Browser push notifications enabled.');

          // Send a test notification
          new Notification('PromptBay', {
            body: 'Push notifications are now active! You will be notified of important updates.',
            icon: '/favicon.ico',
          });
        } else {
          setBrowserPushState(false);
          saveSetting(userId, 'notifications-browser-push', false);
          addToast('warning', 'Push notification permission was denied.');
        }
      } else {
        setBrowserPushState(true);
        saveSetting(userId, 'notifications-browser-push', true);
        addToast('success', 'Browser push notifications enabled.');
      }
    } else {
      setBrowserPushState(false);
      saveSetting(userId, 'notifications-browser-push', false);
      addToast('info', 'Browser push notifications turned off.');
    }
  };

  const setSoundEffects = (enabled: boolean) => {
    setSoundEffectsState(enabled);
    saveSetting(userId, 'notifications-sound-effects', enabled);
    if (enabled) {
      // Play a test sound
      createSound(soundEffectConfigs.success);
      addToast('success', 'Sound effects enabled.');
    } else {
      addToast('info', 'Sound effects turned off.');
    }
  };

  const setWeeklyDigest = (enabled: boolean) => {
    setWeeklyDigestState(enabled);
    saveSetting(userId, 'notifications-weekly-digest', enabled);
    if (enabled) {
      addToast('success', 'You will now receive a weekly digest of your prompt activity.');
    } else {
      addToast('info', 'Weekly digest turned off.');
    }
  };

  const playSound = useCallback(
    (type: 'generate' | 'copy' | 'delete' | 'success' | 'error') => {
      if (soundEffectsEnabled) {
        createSound(soundEffectConfigs[type]);
      }
    },
    [soundEffectsEnabled]
  );

  return (
    <NotificationContext.Provider
      value={{
        emailPrompts,
        emailUpdates,
        browserPush,
        soundEffects: soundEffectsEnabled,
        weeklyDigest,
        setEmailPrompts,
        setEmailUpdates,
        setBrowserPush,
        setSoundEffects,
        setWeeklyDigest,
        playSound,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastContextType {
  addToast: (type: ToastType, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: ToastType, message: string, duration = 4000) => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, type, message, duration }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({ toasts, removeToast }: { toasts: Toast[]; removeToast: (id: string) => void }) {
  return (
    <div className="fixed top-4 left-4 right-4 sm:top-auto sm:bottom-4 sm:left-auto sm:right-4 z-[99999] flex flex-col-reverse gap-2 sm:max-w-sm w-full sm:w-auto pointer-events-none mx-auto sm:mx-0">
      <AnimatePresence>
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, removeToast }: { toast: Toast; removeToast: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, removeToast]);

  const config = {
    success: {
      icon: CheckCircle,
      glassBg: 'bg-emerald-400/10 dark:bg-emerald-500/10',
      border: 'border-emerald-400/30 dark:border-emerald-500/30',
      text: 'text-emerald-700 dark:text-emerald-300',
      iconColor: 'text-emerald-500',
      glow: 'shadow-[0_0_20px_-5px_rgba(52,211,153,0.3)]',
    },
    error: {
      icon: XCircle,
      glassBg: 'bg-red-400/10 dark:bg-red-500/10',
      border: 'border-red-400/30 dark:border-red-500/30',
      text: 'text-red-700 dark:text-red-300',
      iconColor: 'text-red-500',
      glow: 'shadow-[0_0_20px_-5px_rgba(239,68,68,0.3)]',
    },
    warning: {
      icon: AlertTriangle,
      glassBg: 'bg-amber-400/10 dark:bg-amber-500/10',
      border: 'border-amber-400/30 dark:border-amber-500/30',
      text: 'text-amber-700 dark:text-amber-300',
      iconColor: 'text-amber-500',
      glow: 'shadow-[0_0_20px_-5px_rgba(251,191,36,0.3)]',
    },
    info: {
      icon: Info,
      glassBg: 'bg-blue-400/10 dark:bg-blue-500/10',
      border: 'border-blue-400/30 dark:border-blue-500/30',
      text: 'text-blue-700 dark:text-blue-300',
      iconColor: 'text-blue-500',
      glow: 'shadow-[0_0_20px_-5px_rgba(96,165,250,0.3)]',
    },
  };

  const { icon: Icon, glassBg, border, text, iconColor, glow } = config[toast.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl ${glassBg} ${border} ${glow}`}
    >
      {/* Icon with subtle background */}
      <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${glassBg}`}>
        <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${iconColor}`} />
      </div>

      {/* Message */}
      <p  className={`text-xs sm:text-sm flex-1 leading-relaxed pt-0.5 ${text}`}>
        {toast.message}
      </p>

      {/* Close button */}
      <button
        onClick={() => removeToast(toast.id)}
        className={`p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition flex-shrink-0 mt-0.5 ${text}`}
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}
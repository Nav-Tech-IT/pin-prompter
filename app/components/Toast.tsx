'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  exiting: boolean;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    // Start exit animation
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
    );
    // Remove after animation
    const t = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      timers.current.delete(id);
    }, 300);
    timers.current.set(id + '-exit', t);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((prev) => [...prev, { id, message, type, exiting: false }]);

      const t = setTimeout(() => dismiss(id), 3000);
      timers.current.set(id, t);
    },
    [dismiss],
  );

  // Cleanup on unmount
  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <ToastBubble
            key={toast.id}
            toast={toast}
            onDismiss={() => dismiss(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastBubble({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: () => void;
}) {
  const config = {
    success: {
      bar: 'bg-emerald-500',
      icon: '✓',
      iconBg: 'bg-emerald-500',
      text: 'text-gray-800',
      bg: 'bg-white',
    },
    error: {
      bar: 'bg-rose-500',
      icon: '✕',
      iconBg: 'bg-rose-500',
      text: 'text-gray-800',
      bg: 'bg-white',
    },
    info: {
      bar: 'bg-blue-500',
      icon: 'i',
      iconBg: 'bg-blue-500',
      text: 'text-gray-800',
      bg: 'bg-white',
    },
  }[toast.type];

  return (
    <div
      role="alert"
      onClick={onDismiss}
      className={`pointer-events-auto flex items-center gap-3 pr-4 pl-0 py-3 rounded-xl shadow-lg border border-gray-100 min-w-[280px] max-w-[360px] cursor-pointer overflow-hidden ${config.bg} ${
        toast.exiting ? 'toast-exit' : 'toast-enter'
      }`}
    >
      {/* Left color bar */}
      <div className={`self-stretch w-1 rounded-r-full flex-shrink-0 ${config.bar}`} />

      {/* Icon */}
      <span
        className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${config.iconBg}`}
      >
        {config.icon}
      </span>

      {/* Message */}
      <span className={`text-sm font-medium flex-1 ${config.text}`}>
        {toast.message}
      </span>

      {/* Close */}
      <button
        onClick={(e) => { e.stopPropagation(); onDismiss(); }}
        className="flex-shrink-0 text-gray-400 hover:text-gray-600 text-lg leading-none ml-1"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

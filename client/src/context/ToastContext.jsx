import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

    if (duration > 0) {
      const timer = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        timersRef.current.delete(timer);
      }, duration);
      timersRef.current.add(timer);
    }
  }, []);

  const success = useCallback((msg, duration) => addToast(msg, 'success', duration), [addToast]);
  const error = useCallback((msg, duration) => addToast(msg, 'error', duration), [addToast]);
  const info = useCallback((msg, duration) => addToast(msg, 'info', duration), [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, info }}>
      {children}
      <div
        className="fixed bottom-4 right-4 left-4 sm:left-auto z-[60] flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none"
        role="status"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';
          const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border p-3.5 pr-9 shadow-elevated text-[13px] backdrop-blur-xl transition-all duration-200 animate-fade-in-up ${
                isSuccess
                  ? 'bg-emerald-950/80 border-emerald-400/30 text-emerald-100'
                  : isError
                  ? 'bg-rose-950/80 border-rose-400/30 text-rose-100'
                  : 'bg-ink-800/95 border-line-strong text-slate-100'
              }`}
            >
              <span
                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                  isSuccess
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : isError
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-indigo-500/20 text-indigo-300'
                }`}
                aria-hidden="true"
              >
                <Icon className="w-3.5 h-3.5" />
              </span>

              <div className="flex-1 leading-snug pt-0.5">{toast.message}</div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-100 transition-colors p-1 rounded-lg hover:bg-white/5"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

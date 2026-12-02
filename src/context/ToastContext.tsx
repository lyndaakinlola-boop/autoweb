import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type Tone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
}

const ToastContext = createContext<{ showToast: (msg: string, tone?: Tone) => void } | undefined>(
  undefined
);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [list, setList] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, tone: Tone = 'success') => {
    const id = Date.now() + Math.random();
    setList((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setList((prev) => prev.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-2">
        {list.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-xl ${
              t.tone === 'error'
                ? 'border-red-300 bg-red-50 text-red-900'
                : t.tone === 'info'
                  ? 'border-sky-300 bg-white text-[#0B1120]'
                  : 'border-[#38BDF8]/40 bg-[#0B1120] text-white'
            }`}
          >
            {t.tone === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            ) : t.tone === 'info' ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9]" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            )}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => setList((prev) => prev.filter((x) => x.id !== t.id))}
              className="opacity-60 hover:opacity-100"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

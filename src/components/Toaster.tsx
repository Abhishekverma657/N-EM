'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type ToastType = 'error' | 'success' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

const EVENT_NAME = 'nem:toast';

export const toast = {
  error(message: string) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { type: 'error', message } }));
    }
  },
  success(message: string) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { type: 'success', message } }));
    }
  },
  info(message: string) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { type: 'info', message } }));
    }
  },
};

export default function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    function onToast(e: Event) {
      const custom = e as CustomEvent<{ type: ToastType; message: string }>;
      if (!custom.detail?.message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => [...prev, { id, type: custom.detail.type, message: custom.detail.message }]);
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    }
    window.addEventListener(EVENT_NAME, onToast);
    return () => window.removeEventListener(EVENT_NAME, onToast);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      {items.map((item) => {
        const isError = item.type === 'error';
        const isSuccess = item.type === 'success';
        return (
          <div
            key={item.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-xl border backdrop-blur-sm transition-all animate-in fade-in slide-in-from-top-2 ${
              isError
                ? 'bg-[#232021] text-white border-[#bd171c]'
                : isSuccess
                  ? 'bg-emerald-950 text-white border-emerald-500'
                  : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {isError ? (
              <div className="w-6 h-6 rounded-full bg-[#bd171c] flex items-center justify-center shrink-0 mt-0.5">
                <AlertCircle className="w-3.5 h-3.5 text-white" />
              </div>
            ) : isSuccess ? (
              <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <Info className="w-3.5 h-3.5 text-white" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                {isError ? 'Action Failed' : isSuccess ? 'Success' : 'Notice'}
              </div>
              <div className="text-xs font-medium text-white leading-snug mt-0.5">
                {item.message}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              className="text-slate-400 hover:text-white cursor-pointer shrink-0 p-0.5"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

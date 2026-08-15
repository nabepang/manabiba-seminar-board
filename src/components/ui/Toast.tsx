'use client';

import React from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useSeminar();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none px-4">
      {toasts.map((toast) => {
        let bgClass = 'bg-white border-rose-200 text-gray-800 shadow-hover';
        let icon = <CheckCircle2 className="w-5 h-5 text-rose-500 shrink-0" />;

        if (toast.type === 'error') {
          bgClass = 'bg-red-50 border-red-200 text-red-900 shadow-md';
          icon = <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />;
        } else if (toast.type === 'warning') {
          bgClass = 'bg-amber-50 border-amber-200 text-amber-900 shadow-md';
          icon = <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
        } else if (toast.type === 'info') {
          bgClass = 'bg-violet-50 border-violet-200 text-violet-900 shadow-md';
          icon = <Info className="w-5 h-5 text-violet-500 shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl border ${bgClass} transition-all duration-300 transform translate-y-0 animate-in fade-in slide-in-from-bottom-3`}
          >
            <div className="flex items-center gap-3">
              {icon}
              <p className="text-sm font-medium leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100/60 transition-colors"
              aria-label="閉じる"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

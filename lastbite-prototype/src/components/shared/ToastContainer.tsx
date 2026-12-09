import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2.5">
      {toasts.map((t) => {
        const colors =
          t.type === 'success'
            ? 'border-[#C5E4CE] bg-white text-[#172B2A]'
            : t.type === 'error'
            ? 'border-red-200 bg-red-50 text-red-900'
            : t.type === 'warning'
            ? 'border-amber-200 bg-amber-50 text-amber-900'
            : 'border-gray-200 bg-white text-[#172B2A]';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-2xl border p-4 shadow-lg ${colors}`}
          >
            {t.type === 'success' && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#228B57]" />}
            {t.type === 'error' && <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />}
            {(t.type === 'info' || t.type === 'warning') && (
              <Info className="h-5 w-5 shrink-0 text-[#F4A340]" />
            )}
            <div className="flex-1 text-sm">
              <p className="font-bold">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs opacity-80">{t.description}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 opacity-60 hover:opacity-100"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

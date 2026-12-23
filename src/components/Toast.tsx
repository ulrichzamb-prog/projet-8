import React from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle, Terminal } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useSupabase();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none font-mono">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
            ? AlertCircle
            : toast.type === 'warning'
            ? AlertTriangle
            : Info;

        const borderClass =
          toast.type === 'success'
            ? 'border-[#00ff00] bg-[#000000] text-slate-100 shadow-[0_0_12px_rgba(0,255,0,0.3)]'
            : toast.type === 'error'
            ? 'border-red-500 bg-[#000000] text-slate-100 shadow-[0_0_12px_rgba(255,0,0,0.3)]'
            : toast.type === 'warning'
            ? 'border-amber-500 bg-[#000000] text-slate-100 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
            : 'border-[#30363d] bg-[#000000] text-slate-100 shadow-xl';

        const iconColor =
          toast.type === 'success'
            ? 'text-[#00ff00]'
            : toast.type === 'error'
            ? 'text-red-400'
            : toast.type === 'warning'
            ? 'text-amber-400'
            : 'text-slate-300';

        const tagLabel =
          toast.type === 'success'
            ? '[SYS:OK]'
            : toast.type === 'error'
            ? '[SYS:ERR]'
            : toast.type === 'warning'
            ? '[SYS:WARN]'
            : '[SYS:INFO]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-none border transition-all duration-200 animate-in slide-in-from-bottom-2 ${borderClass}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-bold ${iconColor}`}>{tagLabel}</span>
                <h4 className="text-xs font-bold text-white leading-tight truncate">
                  {toast.title}
                </h4>
              </div>
              {toast.message && (
                <p className="text-[11px] text-slate-300 mt-1 leading-normal font-mono">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-500 hover:text-white p-1 -mr-1 -mt-1 transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLES = {
  success: {
    icon: CheckCircle2,
    accent: 'text-emerald-700 dark:text-emerald-300',
    ring: 'ring-emerald-200/80 dark:ring-emerald-500/20',
    bar: 'bg-emerald-600',
  },
  error: {
    icon: AlertCircle,
    accent: 'text-coral',
    ring: 'ring-coral/20 dark:ring-coral/25',
    bar: 'bg-coral',
  },
  info: {
    icon: Info,
    accent: 'text-[#1e3452] dark:text-sky',
    ring: 'ring-ink/10 dark:ring-white/10',
    bar: 'bg-[#1e3452] dark:bg-sky',
  },
};

export default function ToastViewport() {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.success;
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto relative flex animate-slide-in items-start gap-3 overflow-hidden rounded-lg bg-white p-4 pr-10 shadow-lift ring-1 dark:bg-[#1a202b] ${style.ring}`}
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.accent}`} />
            <p className="text-sm leading-5 text-ink/75">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="absolute right-2.5 top-2.5 rounded p-1 text-ink/35 transition-colors hover:bg-mist/50 hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

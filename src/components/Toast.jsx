import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLES = {
  success: {
    icon: CheckCircle2,
    accent: 'text-emerald-600 dark:text-emerald-300',
    ring: 'ring-emerald-100 dark:ring-emerald-400/25',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: AlertCircle,
    accent: 'text-coral',
    ring: 'ring-coral/15 dark:ring-coral/30',
    bar: 'bg-coral',
  },
  info: {
    icon: Info,
    accent: 'text-royal dark:text-sky',
    ring: 'ring-mist dark:ring-sky/30',
    bar: 'bg-royal',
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
            className={`pointer-events-auto relative flex animate-slide-in items-start gap-3 overflow-hidden rounded-2xl bg-white/95 p-4 pr-10 shadow-soft ring-1 backdrop-blur dark:bg-[#1b1f2a]/95 ${style.ring}`}
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.accent}`} />
            <p className="text-sm font-medium leading-snug text-ink/75">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="absolute right-3 top-3 rounded-lg p-1 text-ink/35 transition hover:bg-paper hover:text-ink"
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

import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const width = size === 'lg' ? 'max-w-2xl' : 'max-w-lg';

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-end justify-center bg-black/40 p-0 backdrop-blur-md dark:bg-black/70 sm:items-center sm:p-4">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 max-h-[92vh] w-full ${width} animate-pop-in overflow-y-auto rounded-t-[32px] border border-ink/10 bg-white shadow-lift dark:bg-[#181b24] sm:rounded-[32px]`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-ink/5 bg-white/90 px-5 py-5 backdrop-blur dark:bg-[#181b24]/90 sm:px-7">
          <div>
            <h2 className="display text-xl font-semibold">{title}</h2>
            {subtitle && <p className="mt-1 text-xs text-ink/45">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-ink/40 transition hover:bg-mist/40 hover:text-royal"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-6 sm:px-7">{children}</div>
      </div>
    </div>
  );
}

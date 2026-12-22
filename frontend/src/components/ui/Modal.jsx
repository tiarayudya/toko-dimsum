import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-[500px]',
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end md:items-center justify-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`bg-white w-full ${maxWidth} rounded-t-[24px] md:rounded-card shadow-xl max-h-[92dvh] flex flex-col overflow-hidden`}
      >
        {(title || onClose) && (
          <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3 shrink-0">
            <div>
              {title && <h2 className="text-lg font-bold text-ink">{title}</h2>}
              {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal"
                className="w-9 h-9 rounded-full bg-cream text-ink flex items-center justify-center hover:bg-border transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
        <div className="px-5 pb-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

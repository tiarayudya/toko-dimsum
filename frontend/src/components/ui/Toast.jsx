import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="fixed top-5 right-5 z-[60] max-w-sm animate-fade-in">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-card shadow-lg border text-sm font-medium ${
          isError
            ? 'bg-status-habis-bg border-status-habis-text/20 text-status-habis-text'
            : 'bg-status-aman-bg border-status-aman-text/20 text-status-aman-text'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

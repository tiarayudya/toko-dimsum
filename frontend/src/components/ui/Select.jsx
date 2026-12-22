import { ChevronDown } from 'lucide-react';

export default function Select({
  label,
  error,
  className = '',
  wrapperClassName = '',
  id,
  children,
  ...props
}) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-muted mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={`w-full min-h-[44px] pl-3.5 pr-10 rounded-btn border ${
            error ? 'border-status-habis-text' : 'border-border-strong'
          } bg-white text-ink appearance-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="w-4 h-4 text-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-status-habis-text">{error}</p>}
    </div>
  );
}

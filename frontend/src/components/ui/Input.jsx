export default function Input({
  label,
  error,
  className = '',
  id,
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-muted mb-1.5">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full min-h-[44px] px-4 py-2.5 rounded-btn bg-white border ${
          error ? 'border-status-habis-text' : 'border-border-strong'
        } text-ink placeholder:text-muted/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs font-medium text-status-habis-text">{error}</p>}
    </div>
  );
}

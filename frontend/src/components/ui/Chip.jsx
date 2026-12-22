export default function Chip({
  children,
  active = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-full min-h-[44px] px-5 text-sm font-medium transition-colors whitespace-nowrap ${
        active
          ? 'bg-primary text-white border border-primary'
          : 'bg-white text-ink border border-border hover:border-border-strong'
      } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

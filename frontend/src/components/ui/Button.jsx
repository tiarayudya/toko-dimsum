export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-bold rounded-btn transition-colors min-h-[44px] px-4 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-primary text-white hover:bg-[#b53b25] active:bg-[#a23420] disabled:bg-[#D3C9C0] disabled:text-white',
    outline:
      'bg-white text-primary border border-primary hover:bg-primary/5 active:bg-primary/10 disabled:border-border-strong disabled:text-muted',
    ghost:
      'bg-transparent text-ink hover:bg-black/5 active:bg-black/10 disabled:text-muted',
  };

  const sizes = {
    sm: 'text-sm min-h-[38px] px-3',
    md: 'text-base min-h-[44px] px-5',
    lg: 'text-base min-h-[48px] px-6',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

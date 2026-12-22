export default function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    aman: 'bg-status-aman-bg text-status-aman-text',
    menipis: 'bg-status-menipis-bg text-status-menipis-text',
    habis: 'bg-status-habis-bg text-status-habis-text',
    baru: 'bg-status-baru-bg text-status-baru-text',
    neutral: 'bg-[#EFE7DF] text-ink',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

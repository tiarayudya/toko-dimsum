import { Minus, Plus } from 'lucide-react';

export default function Stepper({
  value,
  onDecrement,
  onIncrement,
  disableIncrement = false,
  size = 'md',
}) {
  const btnSize = size === 'sm' ? 'w-8 h-8 min-h-[32px]' : 'w-9 h-9 min-h-[36px]';

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Kurangi jumlah"
        className={`${btnSize} rounded-full border border-border-strong bg-white text-ink flex items-center justify-center hover:bg-cream active:scale-95 transition`}
      >
        <Minus className="w-4 h-4" />
      </button>
      <span className="min-w-[20px] text-center text-sm font-bold text-ink">{value}</span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={disableIncrement}
        aria-label="Tambah jumlah"
        className={`${btnSize} rounded-full bg-primary text-white flex items-center justify-center hover:bg-[#b53b25] active:scale-95 transition disabled:bg-[#D3C9C0] disabled:cursor-not-allowed`}
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

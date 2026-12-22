import { Plus } from 'lucide-react';
import Stepper from '../../components/ui/Stepper.jsx';
import { LOW_PORTION_THRESHOLD } from '../../lib/constants.js';
import { formatRupiah } from '../../lib/format.js';

function DimsumPlaceholder({ isOutOfStock }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      className={`w-20 h-16 ${isOutOfStock ? 'opacity-50' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M51 22C51 17 55 13 55 8"
        stroke="#C9B4A4"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M69 22C69 17 73 13 73 8"
        stroke="#C9B4A4"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M28 58C28 42.536 42.327 30 60 30C77.673 30 92 42.536 92 58C92 65.18 86.18 71 79 71H41C33.82 71 28 65.18 28 58Z"
        fill="#FFFFFF"
        stroke="#DFCBB9"
        strokeWidth="3"
      />
      <path d="M60 36V52" stroke="#D26D57" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 39L52 52" stroke="#D26D57" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 39L68 52" stroke="#D26D57" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function MenuCard({
  item,
  cartQty,
  remainingPortions,
  isStoreClosed,
  onAdd,
  onDecrement,
  onIncrement,
}) {
  const isOutOfStock = remainingPortions <= 0 && cartQty === 0;
  const isLowStock =
    !isOutOfStock && remainingPortions > 0 && remainingPortions <= LOW_PORTION_THRESHOLD;
  const disableAdd = isStoreClosed || remainingPortions <= 0;

  let photoBg = 'bg-[#F7E8DE]';
  if (isOutOfStock) photoBg = 'bg-[#F3ECE6]';
  else if (isLowStock) photoBg = 'bg-[#FFF1CC]';

  return (
    <div
      className={`bg-white rounded-card border border-border p-3 flex flex-col justify-between transition ${
        isStoreClosed ? 'opacity-70' : ''
      }`}
    >
      <div>
        <div
          className={`relative aspect-square rounded-[14px] ${photoBg} flex items-center justify-center overflow-hidden mb-3`}
        >
          {item.photoUrl ? (
            <img
              src={item.photoUrl}
              alt={`${item.name} ${item.variantLabel}`}
              loading="lazy"
              className={`w-full h-full object-cover ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
            />
          ) : (
            <DimsumPlaceholder isOutOfStock={isOutOfStock} />
          )}

          {!isStoreClosed && isOutOfStock && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-status-habis-bg text-status-habis-text text-xs font-bold px-3 py-1">
              Habis
            </span>
          )}
          {!isStoreClosed && !isOutOfStock && isLowStock && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FFE9A6] text-status-menipis-text text-xs font-bold px-3 py-1">
              Sisa {remainingPortions} porsi
            </span>
          )}
          {!isStoreClosed && !isOutOfStock && !isLowStock && item.isBestSeller && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FFF1CC] text-status-menipis-text text-xs font-bold px-3 py-1">
              Terlaris
            </span>
          )}
        </div>

        <h3 className="text-sm sm:text-base font-bold text-ink leading-snug line-clamp-2">
          {item.name}
        </h3>

        <div className="mt-1.5">
          <span className="inline-block rounded-full bg-[#EFE7DF] text-ink text-xs font-medium px-2.5 py-0.5">
            {item.variantLabel}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={`text-sm sm:text-base font-bold ${
            isOutOfStock || isStoreClosed ? 'text-muted' : 'text-primary'
          }`}
        >
          {formatRupiah(item.price)}
        </span>

        {!isStoreClosed && cartQty > 0 ? (
          <Stepper
            size="sm"
            value={cartQty}
            onDecrement={onDecrement}
            onIncrement={onIncrement}
            disableIncrement={remainingPortions <= 0}
          />
        ) : (
          <button
            type="button"
            disabled={disableAdd}
            onClick={onAdd}
            aria-label={`Tambah ${item.name} ${item.variantLabel}`}
            className="w-11 h-11 min-h-[44px] rounded-full bg-primary text-white flex items-center justify-center hover:bg-[#b53b25] active:scale-95 transition disabled:bg-[#D3C9C0] disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

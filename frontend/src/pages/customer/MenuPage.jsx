import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Lock, ShoppingCart } from 'lucide-react';
import Chip from '../../components/ui/Chip.jsx';
import Button from '../../components/ui/Button.jsx';
import MenuCard from '../../features/menu/MenuCard.jsx';
import { getPublicMenu } from '../../features/menu/menuApi.js';
import { useCart } from '../../context/CartContext.jsx';
import { useStoreStatus } from '../../hooks/useStoreStatus.js';
import { formatJam, formatRupiah } from '../../lib/format.js';

export default function MenuPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const viewOnly = searchParams.get('view') === 'menu';

  const { storeStatus, shopInfo } = useStoreStatus();
  const {
    addItem,
    decrementItem,
    getItemQty,
    reservedBaseByProduct,
    totalItems,
    totalPrice,
  } = useCart();

  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const { categories, items } = useMemo(() => getPublicMenu(), []);

  useEffect(() => {
    if (storeStatus.isClosedAllDay && !viewOnly) {
      navigate('/tutup', { replace: true });
    }
  }, [storeStatus.isClosedAllDay, viewOnly, navigate]);

  const isOrderClosed = !storeStatus.isOpenForOrders;

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'Semua') return items;
    return items.filter((it) => it.categoryName === selectedCategory);
  }, [items, selectedCategory]);

  const waContactUrl = `https://wa.me/${shopInfo.shopWaNumber}?text=${encodeURIComponent(
    'Halo Istana Frozen Food & AA Dimsum, saya ingin bertanya tentang menu.'
  )}`;

  const renderClosedBanner = () => {
    if (!isOrderClosed) return null;

    const today = storeStatus.today;
    const tomorrow = storeStatus.tomorrow;

    let statusDetail = '';
    let nextOpenText = '';

    if (storeStatus.reason === 'BEFORE_ORDER_HOURS' && today) {
      statusDetail = `Pemesanan online dibuka hari ini pukul ${formatJam(today.orderOpenTime)}.`;
    } else if (storeStatus.reason === 'AFTER_ORDER_HOURS' && today) {
      statusDetail = `Pemesanan hari ini sudah ditutup pukul ${formatJam(today.orderCloseTime)}.`;
      nextOpenText = tomorrow
        ? `Pesan online buka lagi besok pukul ${formatJam(tomorrow.orderOpenTime)}.`
        : 'Pesan online buka lagi pada hari operasional berikutnya.';
    } else {
      statusDetail = 'Toko tidak menerima pesanan online hari ini.';
      nextOpenText = tomorrow
        ? `Pesan online buka lagi besok pukul ${formatJam(tomorrow.orderOpenTime)}.`
        : 'Pesan online buka lagi pada hari operasional berikutnya.';
    }

    return (
      <div className="rounded-card bg-[#FFF8DB] border border-[#F3DF9B] p-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 text-status-menipis-text border border-[#F3DF9B]">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-ink leading-snug">
              Pemesanan online sedang tutup
            </h2>
            <p className="text-sm text-ink mt-1">{statusDetail}</p>
            {nextOpenText && (
              <p className="text-sm font-bold text-status-menipis-text mt-0.5">
                {nextOpenText}
              </p>
            )}
          </div>
        </div>

        {today && !today.isClosed && (
          <div className="mt-3 pt-3 border-t border-[#F0DC96] space-y-1.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Jam pesanan online</span>
              <span className="font-bold text-ink">
                {formatJam(today.orderOpenTime)} – {formatJam(today.orderCloseTime)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Jam operasional toko</span>
              <span className="font-bold text-ink">
                {formatJam(today.openTime)} – {formatJam(today.closeTime)}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 pt-4 pb-28">
      {/* Header Banner Merah Bata */}
      <header className="bg-primary text-white rounded-card px-5 sm:px-7 py-3.5 sm:py-4 flex items-center justify-between gap-4 mb-4">
        <h1 className="text-lg sm:text-2xl font-bold tracking-wide leading-tight uppercase">
          ISTANA FROZEN FOOD
          <br />
          &amp; AA DIMSUM
        </h1>
        <img
          src="/logo.png"
          alt="Logo Istana Frozen Food & AA Dimsum"
          className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain scale-110 shrink-0"
        />
      </header>

      {renderClosedBanner()}

      {isOrderClosed && (
        <p className="text-sm text-muted mb-3">Kamu masih bisa melihat menu kami</p>
      )}

      {/* Filter Kategori */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
        <Chip
          active={selectedCategory === 'Semua'}
          onClick={() => setSelectedCategory('Semua')}
        >
          Semua
        </Chip>
        {categories.map((cat) => (
          <Chip
            key={cat.id}
            active={selectedCategory === cat.name}
            onClick={() => setSelectedCategory(cat.name)}
          >
            {cat.name}
          </Chip>
        ))}
      </div>

      {/* Grid Produk Varian */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {filteredItems.map((item) => {
          const reservedBase = reservedBaseByProduct[item.productId] || 0;
          const remainingBase = Math.max(0, item.stockBase - reservedBase);
          const remainingPortions = Math.floor(remainingBase / item.qtyPerPortion);
          const cartQty = getItemQty(item.id);

          return (
            <MenuCard
              key={item.id}
              item={item}
              cartQty={cartQty}
              remainingPortions={remainingPortions}
              isStoreClosed={isOrderClosed}
              onAdd={() => addItem(item)}
              onIncrement={() => addItem(item)}
              onDecrement={() => decrementItem(item.id)}
            />
          );
        })}
      </div>

      {/* Bar Bawah (Sticky dengan safe-area) */}
      {(isOrderClosed || totalItems > 0) && (
        <div className="fixed bottom-0 left-0 right-0 z-30 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2 pointer-events-none">
          <div className="max-w-[1100px] mx-auto pointer-events-auto">
            {isOrderClosed ? (
              <div className="bg-[#EFE7DF] border border-border-strong rounded-card px-4 py-3 shadow-md flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-ink font-medium text-sm sm:text-base">
                  <Lock className="w-5 h-5 text-muted shrink-0" />
                  <span>Pemesanan ditutup</span>
                </div>
                <a
                  href={waContactUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-btn border border-primary bg-white text-primary font-bold text-sm min-h-[44px] px-5 hover:bg-primary/5"
                >
                  Hubungi
                </a>
              </div>
            ) : (
              <div className="bg-white border border-border rounded-card px-4 py-3 shadow-lg flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-ink font-bold text-sm sm:text-base">
                  <ShoppingCart className="w-5 h-5 text-primary shrink-0" />
                  <span>
                    {totalItems} item · {formatRupiah(totalPrice)}
                  </span>
                </div>
                <Button onClick={() => navigate('/data-pemesan')}>Checkout</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

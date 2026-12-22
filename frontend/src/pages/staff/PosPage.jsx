import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingCart, X } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Chip from '../../components/ui/Chip.jsx';
import Button from '../../components/ui/Button.jsx';
import Stepper from '../../components/ui/Stepper.jsx';
import Toast from '../../components/ui/Toast.jsx';
import PaymentModal from '../../features/payments/PaymentModal.jsx';
import SuccessReceiptModal from '../../features/payments/SuccessReceiptModal.jsx';
import { getPublicMenu } from '../../features/menu/menuApi.js';
import { createPosTransaction } from '../../features/pos/posApi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { formatRupiah, formatTanggal } from '../../lib/format.js';

export default function PosPage() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const { categories, items } = useMemo(() => getPublicMenu(), [refreshKey]);

  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  useEffect(() => {
    if (!mobileCartOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileCartOpen]);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const reservedBaseByProduct = useMemo(() => {
    const map = {};
    for (const it of cart) {
      map[it.productId] = (map[it.productId] || 0) + it.qty * it.qtyPerPortion;
    }
    return map;
  }, [cart]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      const catOk =
        selectedCategory === 'Semua' || it.categoryName === selectedCategory;
      const searchOk =
        !q ||
        `${it.name} ${it.variantLabel}`.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [items, selectedCategory, searchQuery]);

  const addItem = (variant) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.menuItemId === variant.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          menuItemId: variant.id,
          productId: variant.productId,
          name: `${variant.name} ${variant.variantLabel}`.trim(),
          qtyPerPortion: variant.qtyPerPortion,
          price: variant.price,
          qty: 1,
        },
      ];
    });
  };

  const decrementItem = (menuItemId) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  const totalPrice = cart.reduce((sum, c) => sum + c.qty * c.price, 0);

  const handleConfirmPayment = ({ paymentMethod, paidAmount }) => {
    try {
      const order = createPosTransaction(
        { items: cart, paymentMethod, paidAmount },
        user
      );
      setPaymentOpen(false);
      setMobileCartOpen(false);
      setCart([]);
      setRefreshKey((k) => k + 1);
      setCompletedOrder(order);
    } catch (err) {
      showToast(err.message || 'Transaksi gagal', 'error');
    }
  };

  const renderCartPanel = () => (
    <Card className="flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
          <div className="flex items-baseline gap-2">
            <h2 className="text-base font-bold text-ink">Keranjang</h2>
            <span className="text-xs text-muted">{totalItems} item</span>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-xs font-bold text-primary hover:underline"
            >
              Kosongkan
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <p className="text-sm text-muted text-center py-10">
            Belum ada produk dipilih
          </p>
        ) : (
          <div className="divide-y divide-border my-2 max-h-[360px] overflow-y-auto">
            {cart.map((c) => {
              const variant = items.find((i) => i.id === c.menuItemId);
              const reserved = reservedBaseByProduct[c.productId] || 0;
              const remainingBase = variant
                ? Math.max(0, variant.stockBase - reserved)
                : 0;
              const canInc = variant
                ? Math.floor(remainingBase / variant.qtyPerPortion) > 0
                : false;

              return (
                <div
                  key={c.menuItemId}
                  className="py-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">{c.name}</p>
                    <p className="text-xs text-muted">{formatRupiah(c.price)}</p>
                  </div>
                  <Stepper
                    size="sm"
                    value={c.qty}
                    onDecrement={() => decrementItem(c.menuItemId)}
                    onIncrement={() => variant && addItem(variant)}
                    disableIncrement={!canInc}
                  />
                  <span className="text-sm font-bold text-ink w-20 text-right shrink-0">
                    {formatRupiah(c.price * c.qty)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-border space-y-3">
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{formatRupiah(totalPrice)}</span>
          </div>
          <div className="flex justify-between items-center font-bold text-base">
            <span className="text-ink">Total</span>
            <span className="text-xl text-primary">{formatRupiah(totalPrice)}</span>
          </div>
        </div>

        <Button
          className="w-full"
          disabled={cart.length === 0}
          onClick={() => setPaymentOpen(true)}
        >
          Bayar · {formatRupiah(totalPrice)}
        </Button>
      </div>
    </Card>
  );

  return (
    <div className="space-y-5 pb-20 md:pb-0">
      <Toast toast={toast} />

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-ink">Kasir</h1>
        <p className="text-sm text-muted mt-1">{formatTanggal(new Date())}</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Kiri: Filter + Grid Produk */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 min-w-0">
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

            <div className="relative w-full lg:w-60 shrink-0">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-white border border-border-strong text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {filteredItems.map((item) => {
              const inCartQty =
                cart.find((c) => c.menuItemId === item.id)?.qty || 0;
              const reserved = reservedBaseByProduct[item.productId] || 0;
              const remainingBase = Math.max(0, item.stockBase - reserved);
              const remainingPortions = Math.floor(
                remainingBase / item.qtyPerPortion
              );
              const isOut = remainingPortions <= 0 && inCartQty === 0;

              return (
                <Card
                  key={item.id}
                  className="relative flex flex-col justify-between gap-3"
                >
                  {inCartQty > 0 && (
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow">
                      x{inCartQty}
                    </span>
                  )}

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-ink leading-snug">
                      {item.name}{' '}
                      <span className="font-medium text-muted text-xs">
                        ({item.variantLabel})
                      </span>
                    </h3>
                    <p className="text-sm font-medium text-muted mt-1">
                      {formatRupiah(item.price)}
                    </p>
                  </div>

                  {isOut ? (
                    <button
                      type="button"
                      disabled
                      className="w-full min-h-[42px] rounded-btn bg-[#EFE9E3] text-muted text-sm font-bold cursor-not-allowed"
                    >
                      Habis
                    </button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={remainingPortions <= 0}
                      onClick={() => addItem(item)}
                      className="w-full"
                    >
                      Tambah
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>

        {/* Kanan: Panel Keranjang Desktop & Tablet */}
        <div className="hidden md:block w-[320px] lg:w-[380px] shrink-0 sticky top-20">
          {renderCartPanel()}
        </div>
      </div>

      {/* Bar Keranjang Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2">
        <div className="bg-white border border-border rounded-card px-4 py-3 shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <span>
              Keranjang · {totalItems} item · {formatRupiah(totalPrice)}
            </span>
          </div>
          <Button size="sm" onClick={() => setMobileCartOpen(true)}>
            Buka
          </Button>
        </div>
      </div>

      {/* Drawer Keranjang Mobile */}
      {mobileCartOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/40 flex items-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileCartOpen(false);
          }}
        >
          <div className="w-full bg-cream rounded-t-[24px] p-4 max-h-[85dvh] overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                className="w-9 h-9 rounded-full bg-white flex items-center justify-center"
                aria-label="Tutup keranjang"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderCartPanel()}
          </div>
        </div>
      )}

      {/* Modal Pembayaran */}
      <PaymentModal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        subtitle={`Transaksi kasir · ${totalItems} item`}
        totalAmount={totalPrice}
        orderCode="KASIR"
        onConfirmPayment={handleConfirmPayment}
      />

      {/* Modal Transaksi Berhasil */}
      <SuccessReceiptModal
        open={Boolean(completedOrder)}
        onClose={() => setCompletedOrder(null)}
        title="Transaksi berhasil"
        closeLabel="Tutup"
        order={completedOrder}
      />
    </div>
  );
}

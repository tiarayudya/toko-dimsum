import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Chip from '../../components/ui/Chip.jsx';
import Button from '../../components/ui/Button.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useStoreStatus } from '../../hooks/useStoreStatus.js';
import { createPublicOrder } from '../../features/checkout/checkoutApi.js';
import { generatePickupSlots } from '../../lib/slots.js';
import { formatJam, formatPickupLabel, formatRupiah } from '../../lib/format.js';
import { MAX_NOTE_LENGTH } from '../../lib/constants.js';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, customerInfo, totalPrice, clearCart } = useCart();
  const { storeStatus, shopInfo } = useStoreStatus();

  const [dayChoice, setDayChoice] = useState('today');
  const [selectedSlotIso, setSelectedSlotIso] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [closedModalOpen, setClosedModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/', { replace: true });
    } else if (!customerInfo.name || !customerInfo.phone) {
      navigate('/data-pemesan', { replace: true });
    }
  }, [items.length, customerInfo.name, customerInfo.phone, navigate]);

  const activeHours = dayChoice === 'today' ? storeStatus.today : storeStatus.tomorrow;
  const activeDateStr =
    dayChoice === 'today' ? storeStatus.todayDateStr : storeStatus.tomorrowDateStr;

  const slots = useMemo(() => {
    if (!activeHours || activeHours.isClosed) return [];
    return generatePickupSlots({
      openTime: activeHours.openTime,
      closeTime: activeHours.closeTime,
      dateStr: activeDateStr,
      now: new Date(),
    });
  }, [activeHours, activeDateStr]);

  // Reset pilihan slot jika hari diganti atau slot terpilih menjadi disabled
  useEffect(() => {
    const stillValid = slots.some((s) => s.iso === selectedSlotIso && !s.disabled);
    if (!stillValid) {
      const firstAvailable = slots.find((s) => !s.disabled);
      setSelectedSlotIso(firstAvailable ? firstAvailable.iso : '');
    }
  }, [slots, selectedSlotIso]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedSlotIso) {
      setErrorMsg('Pilih jam ambil yang tersedia terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const order = createPublicOrder({
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        pickupAt: selectedSlotIso,
        note,
        items,
      });
      clearCart();
      navigate(`/pesanan/${order.publicToken}`, { replace: true });
    } catch (err) {
      if (err.code === 'STORE_CLOSED') {
        setClosedModalOpen(true);
      } else {
        setErrorMsg(err.message || 'Gagal membuat pesanan.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = `https://wa.me/${shopInfo.shopWaNumber}?text=${encodeURIComponent(
    'Halo Istana Frozen Food & AA Dimsum, saya ingin bertanya soal pemesanan.'
  )}`;

  return (
    <div className="min-h-[100dvh] bg-cream">
      <div className="max-w-[560px] mx-auto px-4 pt-4 pb-8">
        {/* Top bar */}
        <header className="flex items-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => navigate('/data-pemesan')}
            aria-label="Kembali"
            className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-ink hover:bg-black/5"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-primary">Checkout</h1>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Atas nama */}
          <Card className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted">Atas nama</p>
              <p className="text-sm sm:text-base font-bold text-ink truncate mt-0.5">
                {customerInfo.name} · {customerInfo.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/data-pemesan')}
              className="text-sm font-bold text-primary hover:underline min-h-[44px] px-2 shrink-0"
            >
              Ubah
            </button>
          </Card>

          {/* Jam ambil */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="text-sm font-bold text-ink">Jam ambil</h2>
              {activeHours && !activeHours.isClosed && (
                <span className="text-xs text-muted">
                  Buka {formatJam(activeHours.openTime)} – {formatJam(activeHours.closeTime)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Chip active={dayChoice === 'today'} onClick={() => setDayChoice('today')}>
                Hari Ini
              </Chip>
              <Chip
                active={dayChoice === 'tomorrow'}
                disabled={!storeStatus.tomorrow}
                onClick={() => setDayChoice('tomorrow')}
              >
                Besok
              </Chip>
              {!storeStatus.tomorrow && (
                <span className="text-xs text-muted">Jam besok belum tersedia</span>
              )}
            </div>

            {slots.length > 0 ? (
              <div className="grid grid-cols-3 min-[360px]:grid-cols-4 md:grid-cols-6 gap-2">
                {slots.map((slot) => {
                  const isSelected = slot.iso === selectedSlotIso;
                  return (
                    <button
                      key={slot.iso}
                      type="button"
                      disabled={slot.disabled}
                      onClick={() => setSelectedSlotIso(slot.iso)}
                      className={`min-h-[44px] rounded-full text-sm font-medium border transition ${
                        slot.disabled
                          ? 'bg-[#EFE9E3] border-transparent text-muted/60 cursor-not-allowed'
                          : isSelected
                          ? 'bg-primary border-primary text-white font-bold'
                          : 'bg-white border-border-strong text-ink hover:border-primary'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <Card className="text-sm text-muted">
                Tidak ada slot jam ambil yang tersedia untuk hari ini.
              </Card>
            )}

            <div className="flex items-center gap-2 mt-2.5 text-xs text-muted">
              <span className="w-3.5 h-3.5 rounded bg-[#EFE9E3] inline-block shrink-0" />
              <span>Slot abu-abu sudah lewat atau penuh</span>
            </div>
          </div>

          {/* Catatan */}
          <div>
            <label htmlFor="checkout-note" className="block text-sm font-bold text-ink mb-2">
              Catatan (opsional)
            </label>
            <div className="relative">
              <textarea
                id="checkout-note"
                rows={3}
                maxLength={MAX_NOTE_LENGTH}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: saus dipisah"
                className="w-full rounded-card bg-white border border-border-strong px-4 py-3 pb-7 text-ink placeholder:text-muted/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
              />
              <span className="absolute bottom-2.5 right-4 text-xs text-muted">
                {note.length}/{MAX_NOTE_LENGTH}
              </span>
            </div>
          </div>

          {/* Ringkasan pesanan */}
          <div>
            <h2 className="text-sm font-bold text-ink mb-2">Ringkasan pesanan</h2>
            <Card className="space-y-2.5">
              <div className="space-y-2">
                {items.map((it) => (
                  <div
                    key={it.menuItemId}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="text-ink flex-1">{it.name}</span>
                    <span className="text-muted w-10 text-center">x{it.qty}</span>
                    <span className="font-medium text-ink w-24 text-right">
                      {formatRupiah(it.price * it.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <hr className="border-border" />

              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-ink">Total</span>
                <span className="text-lg font-bold text-primary">
                  {formatRupiah(totalPrice)}
                </span>
              </div>

              <div className="text-xs text-muted space-y-0.5 pt-1">
                <p className="font-bold text-ink">
                  Ambil: {selectedSlotIso ? formatPickupLabel(selectedSlotIso) : '-'}
                </p>
                <p>Bayar di toko saat ambil (cash atau transfer/QRIS)</p>
              </div>
            </Card>
          </div>

          {errorMsg && (
            <p className="text-sm font-medium text-status-habis-text bg-status-habis-bg rounded-btn px-4 py-2.5">
              {errorMsg}
            </p>
          )}

          <div className="pt-1 pb-[env(safe-area-inset-bottom)]">
            <Button
              type="submit"
              disabled={submitting || !selectedSlotIso}
              className="w-full"
            >
              Pesan Sekarang · {formatRupiah(totalPrice)}
            </Button>
          </div>
        </form>
      </div>

      {/* Modal jika jam pesanan berakhir saat submit (E.2) */}
      {closedModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end md:items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setClosedModalOpen(false);
          }}
        >
          <Card className="w-full max-w-[440px] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-status-menipis-bg text-status-menipis-text flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-ink">Pemesanan sudah ditutup</h3>
                <p className="text-sm text-muted">Pesananmu belum dibuat.</p>
              </div>
            </div>
            <div className="space-y-2">
              <Button className="w-full" onClick={() => navigate('/')}>
                Lihat Menu
              </Button>
              <a href={waUrl} target="_blank" rel="noreferrer" className="block">
                <Button variant="outline" className="w-full">
                  Hubungi via WhatsApp
                </Button>
              </a>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, MapPin } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { getOrderByToken } from '../../features/order-status/orderStatusApi.js';
import { useStoreStatus } from '../../hooks/useStoreStatus.js';
import { ORDER_STATUS } from '../../lib/constants.js';
import {
  formatPickupLabel,
  formatRupiah,
  formatTanggalJamWib,
} from '../../lib/format.js';

export default function OrderStatusPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { shopInfo } = useStoreStatus();
  const [order, setOrder] = useState(() => getOrderByToken(token));

  useEffect(() => {
    const syncOrder = () => setOrder(getOrderByToken(token));
    syncOrder();
    const timer = setInterval(syncOrder, 5000);
    window.addEventListener('storage', syncOrder);
    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', syncOrder);
    };
  }, [token]);

  if (!order) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-xl font-bold text-ink">Pesanan tidak ditemukan</h1>
        <p className="text-sm text-muted">
          Tautan pesanan tidak valid atau sudah tidak tersedia.
        </p>
        <Button onClick={() => navigate('/')}>Kembali ke Menu</Button>
      </div>
    );
  }

  const isConfirmed =
    order.status === ORDER_STATUS.DIPROSES || order.status === ORDER_STATUS.SELESAI;

  const totalItems = order.items.reduce((sum, it) => sum + it.qty, 0);

  const waUrl = `https://wa.me/${shopInfo.shopWaNumber}?text=${encodeURIComponent(
    `Halo Istana Frozen Food & AA Dimsum, saya ingin menanyakan pesanan ${order.code} atas nama ${order.customerName}.`
  )}`;

  return (
    <div className="max-w-[560px] mx-auto px-4 py-8 space-y-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
      {/* Header status */}
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-status-aman-bg text-status-aman-text flex items-center justify-center mb-4">
          <Check className="w-8 h-8 stroke-[2.5]" />
        </div>

        <h1 className="text-2xl font-bold text-ink">Pesanan berhasil dibuat</h1>
        <p className="text-sm text-muted mt-1">
          {isConfirmed
            ? 'Pesananmu sedang disiapkan oleh staff'
            : 'Mohon tunggu konfirmasi dari staff'}
        </p>
        <p className="text-xs text-muted mt-1">
          {formatTanggalJamWib(order.createdAt)}
        </p>

        <div className="mt-3">
          {isConfirmed ? (
            <Badge tone="aman" className="px-4 py-1.5 text-sm">
              Dikonfirmasi
            </Badge>
          ) : (
            <Badge tone="menipis" className="px-4 py-1.5 text-sm">
              Menunggu konfirmasi
            </Badge>
          )}
        </div>
      </div>

      {/* Info ringkas pesanan */}
      <Card className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">No. pesanan</span>
          <span className="font-bold text-ink">{order.code}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">Jam ambil</span>
          <span className="font-bold text-ink">{formatPickupLabel(order.pickupAt)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">Atas nama</span>
          <span className="font-bold text-ink">{order.customerName}</span>
        </div>
      </Card>

      {/* Lokasi ambil toko (muncul saat Dikonfirmasi) */}
      {isConfirmed && (
        <Card className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-status-aman-bg text-status-aman-text flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted">Ambil pesananmu di</p>
              <p className="text-sm font-bold text-ink">{shopInfo.shopName}</p>
              <p className="text-xs text-muted truncate">{shopInfo.shopAddress}</p>
            </div>
          </div>
          {shopInfo.mapsUrl && (
            <a
              href={shopInfo.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-status-aman-text text-status-aman-text text-xs font-bold px-3.5 min-h-[36px] shrink-0 hover:bg-status-aman-bg"
            >
              Maps
            </a>
          )}
        </Card>
      )}

      {/* Detail item pesanan */}
      <Card className="space-y-3">
        <div className="grid grid-cols-12 text-xs font-medium text-muted pb-1">
          <span className="col-span-5">Item</span>
          <span className="col-span-2 text-center">Qty</span>
          <span className="col-span-2 text-right">Harga</span>
          <span className="col-span-3 text-right">Subtotal</span>
        </div>

        <div className="space-y-2 text-sm">
          {order.items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 items-center gap-1">
              <span className="col-span-5 text-ink">{it.nameSnapshot}</span>
              <span className="col-span-2 text-center text-ink">{it.qty}</span>
              <span className="col-span-2 text-right text-muted">
                {formatRupiah(it.priceSnapshot)}
              </span>
              <span className="col-span-3 text-right font-medium text-ink">
                {formatRupiah(it.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <hr className="border-border" />

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-ink">Total ({totalItems} item)</span>
          <span className="text-lg font-bold text-primary">
            {formatRupiah(order.total)}
          </span>
        </div>

        <div className="text-xs text-muted space-y-1 pt-1">
          <p>Pembayaran: bayar di toko saat ambil</p>
          <p>Catatan: {order.note ? order.note : 'tidak ada'}</p>
        </div>
      </Card>

      {!isConfirmed && (
        <p className="text-xs text-center text-muted px-4">
          Simpan nomor pesanan dan tunjukkan ke staff saat mengambil pesanan.
        </p>
      )}

      <div className="space-y-3 pt-2">
        <a href={waUrl} target="_blank" rel="noreferrer" className="block">
          <Button className="w-full">Hubungi via WhatsApp</Button>
        </a>
        <Button variant="outline" className="w-full" onClick={() => navigate('/')}>
          Kembali ke Menu
        </Button>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { useStoreStatus } from '../../hooks/useStoreStatus.js';
import { formatJam } from '../../lib/format.js';

export default function StoreClosedPage() {
  const navigate = useNavigate();
  const { storeStatus, shopInfo } = useStoreStatus();

  const tomorrow = storeStatus.tomorrow;
  const waUrl = `https://wa.me/${shopInfo.shopWaNumber}?text=${encodeURIComponent(
    'Halo Istana Frozen Food & AA Dimsum, saya ingin bertanya tentang jam buka toko.'
  )}`;

  return (
    <div className="max-w-[560px] mx-auto px-4 py-8 min-h-[100dvh] flex flex-col justify-between">
      <div className="flex flex-col items-center text-center">
        <img
          src="/logo.png"
          alt="Logo Istana Frozen Food & AA Dimsum"
          className="w-28 h-28 object-contain mb-4"
        />

        <h1 className="text-2xl font-bold text-ink">Toko tutup hari ini</h1>
        <p className="text-sm text-muted mt-2">
          Kami tidak menerima pesanan online hari ini.
        </p>
        <p className="text-sm font-bold text-primary mt-1">Sampai jumpa besok!</p>

        <Card className="w-full text-left mt-6 space-y-4">
          {/* Alamat toko */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-status-aman-bg text-status-aman-text flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted">Alamat toko</p>
                <p className="text-sm font-bold text-ink mt-0.5">
                  {shopInfo.shopAddress}
                </p>
              </div>
            </div>
            {shopInfo.mapsUrl && (
              <a
                href={shopInfo.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-status-aman-text whitespace-nowrap hover:underline mt-1"
              >
                Buka Maps
              </a>
            )}
          </div>

          <hr className="border-border" />

          {/* Jam Pemesanan Online */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-status-menipis-bg text-status-menipis-text flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted">Jam Pemesanan Online</p>
                <p className="text-sm font-bold text-ink mt-0.5">
                  {tomorrow
                    ? `Besok, ${formatJam(tomorrow.orderOpenTime)} – ${formatJam(
                        tomorrow.orderCloseTime
                      )}`
                    : 'Jadwal besok belum diatur'}
                </p>
              </div>
            </div>
            <Badge tone="habis" className="shrink-0">
              Tutup hari ini
            </Badge>
          </div>

          <hr className="border-border" />

          <p className="text-xs text-muted">
            Pertanyaan soal pesanan? Hubungi kami lewat WhatsApp.
          </p>
        </Card>
      </div>

      <div className="mt-8 space-y-3 pb-[env(safe-area-inset-bottom)]">
        <a href={waUrl} target="_blank" rel="noreferrer" className="block">
          <Button className="w-full">Hubungi via WhatsApp</Button>
        </a>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => navigate('/?view=menu')}
        >
          Kembali ke Menu
        </Button>
      </div>
    </div>
  );
}

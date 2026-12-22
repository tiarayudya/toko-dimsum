import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { formatRupiah } from '../../lib/format.js';

export default function QrisBox({ amount, orderCode }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showStaticFallback, setShowStaticFallback] = useState(false);

  useEffect(() => {
    const payload = showStaticFallback
      ? '00020101021151440014ID.CO.QRIS.WWW0215ID12345678901235802ID5924ISTANA FROZEN FOOD DIMSUM6006PADANG6304ABCD'
      : `00020101021251440014ID.CO.QRIS.WWW0215ID123456789012354${String(amount).length
          .toString()
          .padStart(2, '0')}${amount}5802ID5924ISTANA FROZEN FOOD DIMSUM6006PADANG6304${String(
          orderCode || '0000'
        ).slice(-4)}`;

    QRCode.toDataURL(payload, { width: 220, margin: 1 })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [amount, orderCode, showStaticFallback]);

  return (
    <div className="flex flex-col items-center text-center py-2">
      <div className="w-44 h-44 rounded-card border border-border bg-white p-2.5 flex items-center justify-center shadow-sm">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="Kode QRIS Pembayaran"
            className="w-full h-full object-contain"
          />
        ) : (
          <span className="text-xs text-muted">Memuat QR...</span>
        )}
      </div>

      <p className="text-sm font-bold text-ink mt-3">
        Pindai dengan aplikasi bank atau e-wallet
      </p>

      {showStaticFallback ? (
        <p className="text-xs text-muted mt-1">
          QRIS biasa aktif · Pastikan pelanggan mengetik nominal{' '}
          <strong className="text-ink">{formatRupiah(amount)}</strong>
        </p>
      ) : (
        <span className="mt-2 inline-flex items-center rounded-full bg-status-menipis-bg text-status-menipis-text text-xs font-bold px-3 py-1">
          Menunggu pembayaran
        </span>
      )}

      <button
        type="button"
        onClick={() => setShowStaticFallback((v) => !v)}
        className="mt-2 text-xs font-bold text-primary hover:underline"
      >
        {showStaticFallback
          ? 'Kembali ke QRIS otomatis'
          : 'QR tidak terbaca? Tampilkan QRIS biasa'}
      </button>
    </div>
  );
}

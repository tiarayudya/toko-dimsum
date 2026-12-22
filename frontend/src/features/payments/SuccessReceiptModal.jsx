import { Check } from 'lucide-react';
import Modal from '../../components/ui/Modal.jsx';
import Button from '../../components/ui/Button.jsx';
import { PAYMENT_METHOD } from '../../lib/constants.js';
import { formatRupiah, formatTanggalJamWib } from '../../lib/format.js';

export default function SuccessReceiptModal({
  open,
  onClose,
  title = 'Transaksi berhasil',
  closeLabel = 'Tutup',
  order,
}) {
  if (!order) return null;

  const isCash = order.paymentMethod === PAYMENT_METHOD.CASH;
  const methodLabel = isCash ? 'Cash' : 'Transfer/QRIS';

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Modal open={open} onClose={onClose} maxWidth="max-w-[440px]">
        <div className="flex flex-col items-center text-center pt-3 pb-1">
          <div className="w-16 h-16 rounded-full bg-status-aman-bg text-status-aman-text flex items-center justify-center mb-4">
            <Check className="w-8 h-8 stroke-[2.5]" />
          </div>

          <h2 className="text-xl font-bold text-ink">{title}</h2>
          <p className="text-sm text-ink mt-1.5">
            {order.source === 'ONLINE' ? `${order.customerName} · ` : ''}
            {formatRupiah(order.total)} · {methodLabel}
            {isCash && order.changeAmount > 0
              ? ` · Kembalian ${formatRupiah(order.changeAmount)}`
              : ''}
          </p>
          <p className="text-xs text-muted mt-1">
            Stok dan laporan penjualan sudah diperbarui
          </p>

          <div className="grid grid-cols-2 gap-3 w-full mt-6">
            <Button variant="outline" onClick={onClose}>
              {closeLabel}
            </Button>
            <Button onClick={handlePrint}>Cetak Struk</Button>
          </div>
        </div>
      </Modal>

      {/* Area Struk Khusus Print (disembunyikan di layar, tampil saat window.print) */}
      {open && (
        <div className="hidden print:block fixed inset-0 bg-white text-black p-4 text-xs font-mono">
          <div className="max-w-[300px] mx-auto space-y-2">
            <div className="text-center border-b border-dashed border-black pb-2">
              <p className="font-bold text-sm">ISTANA FROZEN FOOD &amp; AA DIMSUM</p>
              <p>{order.code}</p>
              <p>{formatTanggalJamWib(order.paidAt || order.createdAt)}</p>
            </div>

            <div className="space-y-1 border-b border-dashed border-black pb-2">
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between gap-2">
                  <span>
                    {it.nameSnapshot} x{it.qty}
                  </span>
                  <span>{formatRupiah(it.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{formatRupiah(order.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Metode</span>
                <span>{methodLabel}</span>
              </div>
              {isCash && (
                <>
                  <div className="flex justify-between">
                    <span>Uang diterima</span>
                    <span>{formatRupiah(order.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kembalian</span>
                    <span>{formatRupiah(order.changeAmount || 0)}</span>
                  </div>
                </>
              )}
            </div>

            <p className="text-center pt-2 border-t border-dashed border-black">
              Terima kasih telah berbelanja!
            </p>
          </div>
        </div>
      )}
    </>
  );
}

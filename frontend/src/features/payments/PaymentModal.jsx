import { useEffect, useState } from 'react';
import Modal from '../../components/ui/Modal.jsx';
import Button from '../../components/ui/Button.jsx';
import QrisBox from '../../components/common/QrisBox.jsx';
import { PAYMENT_METHOD } from '../../lib/constants.js';
import { formatRupiah } from '../../lib/format.js';

export default function PaymentModal({
  open,
  onClose,
  subtitle,
  totalAmount,
  orderCode,
  onConfirmPayment,
}) {
  const [method, setMethod] = useState(PAYMENT_METHOD.CASH);
  const [paidInput, setPaidInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMethod(PAYMENT_METHOD.CASH);
      setPaidInput(String(totalAmount || ''));
      setError('');
    }
  }, [open, totalAmount]);

  const paidNum = Number(String(paidInput).replace(/\D/g, '')) || 0;
  const change = paidNum - totalAmount;
  const isCashValid = paidNum >= totalAmount;

  const handleSubmit = () => {
    setError('');
    if (method === PAYMENT_METHOD.CASH && !isCashValid) {
      setError('Uang diterima tidak boleh kurang dari total tagihan');
      return;
    }
    onConfirmPayment({
      paymentMethod: method,
      paidAmount: method === PAYMENT_METHOD.CASH ? paidNum : totalAmount,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Pembayaran" subtitle={subtitle}>
      <div className="space-y-4">
        {/* Total Tagihan */}
        <div className="rounded-[16px] bg-cream border border-border px-4 py-3">
          <p className="text-xs text-muted">Total tagihan</p>
          <p className="text-2xl font-bold text-primary mt-0.5">
            {formatRupiah(totalAmount)}
          </p>
        </div>

        {/* Tab Metode Bayar */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMethod(PAYMENT_METHOD.CASH);
              setError('');
            }}
            className={`min-h-[44px] rounded-full text-sm font-bold border transition ${
              method === PAYMENT_METHOD.CASH
                ? 'bg-primary border-primary text-white'
                : 'bg-white border-border-strong text-ink hover:border-primary'
            }`}
          >
            Cash
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod(PAYMENT_METHOD.TRANSFER_QRIS);
              setError('');
            }}
            className={`min-h-[44px] rounded-full text-sm font-bold border transition ${
              method === PAYMENT_METHOD.TRANSFER_QRIS
                ? 'bg-primary border-primary text-white'
                : 'bg-white border-border-strong text-ink hover:border-primary'
            }`}
          >
            Transfer/QRIS
          </button>
        </div>

        {method === PAYMENT_METHOD.CASH ? (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="cash-paid-input"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Uang diterima
              </label>
              <input
                id="cash-paid-input"
                type="text"
                inputMode="numeric"
                value={paidNum > 0 ? formatRupiah(paidNum) : ''}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  setPaidInput(raw);
                  setError('');
                }}
                placeholder="Rp0"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-btn bg-white border border-border-strong font-bold text-ink focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Pilihan cepat */}
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Uang pas', amount: totalAmount },
                { label: 'Rp100.000', amount: 100000 },
                { label: 'Rp150.000', amount: 150000 },
              ].map((chip) => {
                const active = paidNum === chip.amount;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => setPaidInput(String(chip.amount))}
                    className={`px-3.5 min-h-[38px] rounded-full border text-xs font-medium transition ${
                      active
                        ? 'bg-primary border-primary text-white font-bold'
                        : 'bg-white border-border-strong text-ink hover:border-primary'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Kembalian */}
            <div
              className={`rounded-[16px] px-4 py-3 flex items-center justify-between ${
                isCashValid
                  ? 'bg-status-aman-bg text-status-aman-text'
                  : 'bg-status-habis-bg text-status-habis-text'
              }`}
            >
              <span className="text-sm font-medium">
                {isCashValid ? 'Kembalian' : 'Kurang bayar'}
              </span>
              <span className="text-lg font-bold">
                {formatRupiah(Math.abs(change))}
              </span>
            </div>
          </div>
        ) : (
          <QrisBox amount={totalAmount} orderCode={orderCode} />
        )}

        {error && (
          <p className="text-xs font-medium text-status-habis-text">{error}</p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={method === PAYMENT_METHOD.CASH && !isCashValid}
          >
            {method === PAYMENT_METHOD.CASH
              ? 'Konfirmasi Pembayaran'
              : 'Pembayaran Diterima'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

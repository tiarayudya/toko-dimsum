import { useEffect, useState } from 'react';
import { Calendar, Minus, Plus } from 'lucide-react';
import Modal from '../../components/ui/Modal.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { formatTanggal } from '../../lib/format.js';
import { formatStockDisplay, getStockStatus } from './stockApi.js';
import { STOCK_STATUS } from '../../lib/constants.js';

export default function StockInModal({ open, onClose, product, onSave }) {
  const [unitMode, setUnitMode] = useState('STOCK_UNIT');
  const [quantity, setQuantity] = useState(2);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open && product) {
      setUnitMode(product.unitsPerStockUnit > 1 ? 'STOCK_UNIT' : 'BASE_UNIT');
      setQuantity(1);
      setNote('');
    }
  }, [open, product]);

  if (!product) return null;

  const status = getStockStatus(product.stockBase, product.minStockBase);
  const stockDisplay = formatStockDisplay(product);
  const addedBase =
    unitMode === 'STOCK_UNIT'
      ? quantity * product.unitsPerStockUnit
      : quantity;
  const afterStockBase = product.stockBase + addedBase;
  const afterStatus = getStockStatus(afterStockBase, product.minStockBase);
  const afterDisplay = formatStockDisplay({
    ...product,
    stockBase: afterStockBase,
  });

  const statusTone = (s) =>
    s === STOCK_STATUS.AMAN ? 'aman' : s === STOCK_STATUS.MENIPIS ? 'menipis' : 'habis';
  const statusLabel = (s) =>
    s === STOCK_STATUS.AMAN ? 'Aman' : s === STOCK_STATUS.MENIPIS ? 'Menipis' : 'Habis';

  const unitLabel =
    unitMode === 'STOCK_UNIT' ? product.stockUnitName : product.baseUnit;

  return (
    <Modal open={open} onClose={onClose} title="Stok Masuk" maxWidth="max-w-[520px]">
      <div className="space-y-4">
        {/* Info Produk */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-[14px] bg-[#F7E8DE] flex items-center justify-center overflow-hidden shrink-0">
            {product.photoUrl ? (
              <img
                src={product.photoUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs font-bold text-primary">
                {product.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-ink">{product.name}</h3>
              <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
            </div>
            <p className="text-xs text-muted mt-0.5">
              Stok {stockDisplay.mainText} {stockDisplay.equivalentText} ·{' '}
              {stockDisplay.minText}
            </p>
          </div>
        </div>

        {/* Satuan masuk */}
        {product.unitsPerStockUnit > 1 && (
          <div>
            <p className="text-sm font-medium text-ink mb-1.5">Satuan masuk</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setUnitMode('STOCK_UNIT')}
                className={`px-4 min-h-[40px] rounded-full text-sm font-medium border transition ${
                  unitMode === 'STOCK_UNIT'
                    ? 'bg-primary border-primary text-white font-bold'
                    : 'bg-white border-border-strong text-ink'
                }`}
              >
                {product.stockUnitName} ({product.unitsPerStockUnit} {product.baseUnit})
              </button>
              <button
                type="button"
                onClick={() => setUnitMode('BASE_UNIT')}
                className={`px-4 min-h-[40px] rounded-full text-sm font-medium border transition ${
                  unitMode === 'BASE_UNIT'
                    ? 'bg-primary border-primary text-white font-bold'
                    : 'bg-white border-border-strong text-ink'
                }`}
              >
                {product.baseUnit}
              </button>
            </div>
          </div>
        )}

        {/* Jumlah stok masuk */}
        <div>
          <p className="text-sm font-medium text-ink mb-1.5">Jumlah stok masuk</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-11 h-11 rounded-btn border border-border-strong bg-white flex items-center justify-center hover:bg-cream"
              aria-label="Kurangi jumlah"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="flex-1 min-h-[44px] px-4 rounded-btn border border-border-strong bg-white flex items-center justify-between">
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full text-center font-bold text-ink focus:outline-none"
              />
              <span className="text-xs text-muted shrink-0">{unitLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-11 h-11 rounded-btn bg-primary text-white flex items-center justify-center hover:bg-[#b53b25]"
              aria-label="Tambah jumlah"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mt-2">
            {[1, 2, 5, 10].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQuantity(n)}
                className={`px-3.5 min-h-[34px] rounded-full text-xs font-bold border transition ${
                  quantity === n
                    ? 'bg-primary border-primary text-white'
                    : 'bg-white border-border-strong text-ink hover:border-primary'
                }`}
              >
                +{n}
              </button>
            ))}
          </div>
        </div>

        {/* Strip konversi */}
        {unitMode === 'STOCK_UNIT' && product.unitsPerStockUnit > 1 && (
          <div className="rounded-btn bg-status-menipis-bg px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="text-ink">
              Konversi: {quantity} {product.stockUnitName} x {product.unitsPerStockUnit}{' '}
              {product.baseUnit} =
            </span>
            <span className="font-bold text-status-menipis-text">
              +{addedBase} {product.baseUnit}
            </span>
          </div>
        )}

        {/* Tanggal */}
        <div>
          <p className="text-sm font-medium text-ink mb-1.5">Tanggal</p>
          <div className="min-h-[44px] px-4 rounded-btn border border-border-strong bg-cream/60 flex items-center justify-between text-sm text-ink">
            <span>{formatTanggal(new Date())}</span>
            <Calendar className="w-4 h-4 text-muted" />
          </div>
        </div>

        {/* Catatan */}
        <div>
          <label
            htmlFor="stock-in-note"
            className="block text-sm font-medium text-ink mb-1.5"
          >
            Catatan (opsional)
          </label>
          <input
            id="stock-in-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: produksi pagi"
            className="w-full min-h-[44px] px-4 rounded-btn border border-border-strong bg-white text-ink placeholder:text-muted/60 focus:outline-none focus:border-primary"
          />
        </div>

        {/* Pratinjau stok sesudah ditambah */}
        <div className="rounded-[16px] bg-cream border border-border p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted">Stok setelah ditambah</p>
            <p className="text-lg font-bold text-ink mt-0.5">
              {stockDisplay.mainText} <span className="text-muted mx-1">→</span>{' '}
              {afterDisplay.mainText}
            </p>
            <p className="text-xs text-muted mt-1">
              {afterDisplay.equivalentText}
              {(product.variants || []).map(
                (v) =>
                  ` · ${v.variantLabel}: ${Math.floor(
                    afterStockBase / v.qtyPerPortion
                  )} porsi`
              )}
            </p>
          </div>
          <Badge tone={statusTone(afterStatus)}>{statusLabel(afterStatus)}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() =>
              onSave({
                productId: product.id,
                unitMode,
                quantity,
                note,
              })
            }
          >
            Simpan Stok
          </Button>
        </div>
      </div>
    </Modal>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Trash2, Upload } from 'lucide-react';
import Modal from '../../components/ui/Modal.jsx';
import Button from '../../components/ui/Button.jsx';
import Select from '../../components/ui/Select.jsx';
import Toggle from '../../components/ui/Toggle.jsx';
import { MAX_UPLOAD_SIZE_BYTES } from '../../lib/constants.js';

export default function AddProductModal({ open, onClose, categories = [], onSave }) {
  const fileRef = useRef(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(1);
  const [description, setDescription] = useState('');
  const [baseUnit, setBaseUnit] = useState('pcs');
  const [stockUnitName, setStockUnitName] = useState('kotak');
  const [unitsPerStockUnit, setUnitsPerStockUnit] = useState(20);
  const [initialStock, setInitialStock] = useState(1);
  const [initialStockUnit, setInitialStockUnit] = useState('STOCK_UNIT');
  const [minStock, setMinStock] = useState(20);
  const [minStockUnit, setMinStockUnit] = useState('BASE_UNIT');
  const [variants, setVariants] = useState([
    { variantLabel: 'Isi 5', qtyPerPortion: 5, price: 15000, cost: 9000 },
    { variantLabel: 'Isi 7', qtyPerPortion: 7, price: 20000, cost: 12000 },
  ]);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPhotoUrl(null);
      setName('');
      setCategoryId(categories[0]?.id || 1);
      setDescription('');
      setBaseUnit('pcs');
      setStockUnitName('kotak');
      setUnitsPerStockUnit(20);
      setInitialStock(1);
      setInitialStockUnit('STOCK_UNIT');
      setMinStock(20);
      setMinStockUnit('BASE_UNIT');
      setVariants([
        { variantLabel: 'Isi 5', qtyPerPortion: 5, price: 15000, cost: 9000 },
      ]);
      setIsActive(true);
      setError('');
    }
  }, [open, categories]);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Format foto harus JPG atau PNG');
      return;
    }
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      setError('Ukuran foto maksimal 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const initialBaseTotal =
    initialStockUnit === 'STOCK_UNIT'
      ? (Number(initialStock) || 0) * (Number(unitsPerStockUnit) || 1)
      : Number(initialStock) || 0;

  const handleVariantChange = (idx, field, value) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nama produk wajib diisi');
      return;
    }
    if (variants.length === 0) {
      setError('Minimal harus ada 1 varian penjualan');
      return;
    }
    for (const v of variants) {
      if (!v.variantLabel.trim() || Number(v.qtyPerPortion) <= 0 || Number(v.price) <= 0) {
        setError('Lengkapi nama varian, isi per porsi, dan harga jual');
        return;
      }
    }

    onSave({
      photoUrl,
      name,
      categoryId,
      description,
      baseUnit,
      stockUnitName,
      unitsPerStockUnit,
      initialStock,
      initialStockUnit,
      minStock,
      minStockUnit,
      variants,
      isActive,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Tambah Produk" maxWidth="max-w-[740px]">
      <form onSubmit={handleSubmit} className="space-y-5 text-sm">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handlePhoto}
        />

        {/* Foto & Info Dasar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4">
            <p className="text-xs font-medium text-muted mb-1.5">Foto produk</p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full h-40 rounded-[16px] border border-dashed border-border-strong bg-cream/60 flex flex-col items-center justify-center overflow-hidden hover:border-primary transition"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-primary px-3 text-center">
                  <Upload className="w-5 h-5" />
                  <span className="text-xs font-bold">Unggah foto</span>
                  <span className="text-[11px] text-muted">JPG/PNG, maks 2 MB</span>
                </div>
              )}
            </button>
            <p className="text-[11px] text-muted mt-1">Foto tampil di menu pelanggan</p>
          </div>

          <div className="md:col-span-8 space-y-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                Nama produk
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Dimsum Ayam Mini"
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
              />
            </div>

            <Select
              label="Kategori"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                Deskripsi singkat
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: dimsum ayam kemasan kotak"
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
              />
            </div>
          </div>
        </div>

        <hr className="border-border" />

        {/* Bagian Stok */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-ink">Stok</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Satuan dasar"
              value={baseUnit}
              onChange={(e) => setBaseUnit(e.target.value)}
            >
              <option value="pcs">pcs</option>
              <option value="gelas">gelas</option>
              <option value="gram">gram</option>
            </Select>

            <Select
              label="Satuan stok"
              value={stockUnitName}
              onChange={(e) => setStockUnitName(e.target.value)}
            >
              <option value="kotak">kotak</option>
              <option value="pack">pack</option>
              <option value="kg">kg</option>
            </Select>

            <div>
              <label className="block text-xs text-muted mb-1">
                Isi per satuan stok
              </label>
              <div className="min-h-[44px] px-3 rounded-btn border border-border-strong bg-white flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={unitsPerStockUnit}
                  onChange={(e) => setUnitsPerStockUnit(e.target.value)}
                  className="w-full focus:outline-none"
                />
                <span className="text-xs text-muted whitespace-nowrap">
                  {baseUnit} / {stockUnitName}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-muted mb-1">Stok awal</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={initialStock}
                  onChange={(e) => setInitialStock(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-btn border border-border-strong bg-white"
                />
                <Select
                  wrapperClassName="w-28 shrink-0"
                  value={initialStockUnit}
                  onChange={(e) => setInitialStockUnit(e.target.value)}
                >
                  <option value="STOCK_UNIT">{stockUnitName}</option>
                  <option value="BASE_UNIT">{baseUnit}</option>
                </Select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Stok minimum</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-btn border border-border-strong bg-white"
                />
                <Select
                  wrapperClassName="w-28 shrink-0"
                  value={minStockUnit}
                  onChange={(e) => setMinStockUnit(e.target.value)}
                >
                  <option value="BASE_UNIT">{baseUnit}</option>
                  <option value="STOCK_UNIT">{stockUnitName}</option>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-border" />

        {/* Bagian Varian Penjualan */}
        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-bold text-ink">Varian penjualan</h3>
            <p className="text-xs text-muted">
              Satu produk bisa dijual dalam beberapa varian isi. Stok dihitung dari
              satuan dasar.
            </p>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end bg-cream/40 md:bg-transparent p-3 md:p-0 rounded-btn border border-border md:border-none"
              >
                <div className="md:col-span-3">
                  <label className="block text-[11px] text-muted mb-1">
                    Nama varian
                  </label>
                  <input
                    type="text"
                    value={v.variantLabel}
                    onChange={(e) =>
                      handleVariantChange(idx, 'variantLabel', e.target.value)
                    }
                    placeholder="Isi 5"
                    className="w-full min-h-[42px] px-3 rounded-btn border border-border-strong bg-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] text-muted mb-1">
                    Isi per porsi
                  </label>
                  <div className="min-h-[42px] px-3 rounded-btn border border-border-strong bg-white flex items-center gap-1">
                    <input
                      type="number"
                      min={1}
                      value={v.qtyPerPortion}
                      onChange={(e) =>
                        handleVariantChange(idx, 'qtyPerPortion', e.target.value)
                      }
                      className="w-full focus:outline-none"
                    />
                    <span className="text-xs text-muted">{baseUnit}</span>
                  </div>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] text-muted mb-1">
                    Harga jual
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={v.price}
                    onChange={(e) =>
                      handleVariantChange(idx, 'price', e.target.value)
                    }
                    placeholder="15000"
                    className="w-full min-h-[42px] px-3 rounded-btn border border-border-strong bg-white"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] text-muted mb-1">
                    Harga modal (opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={v.cost}
                    onChange={(e) =>
                      handleVariantChange(idx, 'cost', e.target.value)
                    }
                    placeholder="9000"
                    className="w-full min-h-[42px] px-3 rounded-btn border border-border-strong bg-white"
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Hapus varian"
                    className="w-10 h-10 rounded-btn border border-border-strong text-primary flex items-center justify-center hover:bg-status-habis-bg disabled:opacity-40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                { variantLabel: '', qtyPerPortion: 1, price: '', cost: '' },
              ])
            }
            className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-btn border border-dashed border-primary text-primary text-xs font-bold hover:bg-primary/5"
          >
            <Plus className="w-4 h-4" />
            Tambah varian
          </button>

          {/* Strip hitungan otomatis */}
          <div className="rounded-btn bg-status-aman-bg text-status-aman-text px-4 py-2.5 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>
              Dari stok awal {initialBaseTotal} {baseUnit}:{' '}
              {variants
                .filter((v) => v.variantLabel && Number(v.qtyPerPortion) > 0)
                .map(
                  (v) =>
                    `${v.variantLabel} menjadi ${Math.floor(
                      initialBaseTotal / Number(v.qtyPerPortion)
                    )} porsi`
                )
                .join(' dan ') || '-'}
            </span>
          </div>
        </div>

        {/* Toggle tampil di menu pelanggan */}
        <div className="rounded-[14px] bg-cream px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-ink">
              Tampilkan di menu pelanggan
            </p>
            <p className="text-xs text-muted">
              Semua varian aktif bisa dipesan pelanggan
            </p>
          </div>
          <Toggle checked={isActive} onChange={setIsActive} />
        </div>

        {error && (
          <p className="text-xs font-medium text-status-habis-text bg-status-habis-bg px-3 py-2 rounded-btn">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-1">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">Simpan Produk</Button>
        </div>
      </form>
    </Modal>
  );
}

import { useMemo, useRef, useState } from 'react';
import { Camera, CheckCircle2, Search, Upload } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Chip from '../../components/ui/Chip.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Toast from '../../components/ui/Toast.jsx';
import StockInModal from '../../features/stock/StockInModal.jsx';
import AddProductModal from '../../features/stock/AddProductModal.jsx';
import {
  addProductStockIn,
  createAdminProduct,
  formatStockDisplay,
  getStaffProducts,
  getStockStatus,
  updateProductPhoto,
} from '../../features/stock/stockApi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { MAX_UPLOAD_SIZE_BYTES, STOCK_STATUS } from '../../lib/constants.js';

export default function StockProductPage() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const { categories, products } = useMemo(() => getStaffProducts(), [refreshKey]);

  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [stockInProduct, setStockInProduct] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [bannerSuccess, setBannerSuccess] = useState(null);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);
  const [photoTargetId, setPhotoTargetId] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const showSuccessBanner = (title, detail) => {
    setBannerSuccess({ title, detail });
    setTimeout(() => setBannerSuccess(null), 4000);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk =
        selectedCategory === 'Semua' || p.categoryName === selectedCategory;
      const searchOk = !q || p.name.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleSaveStockIn = ({ productId, unitMode, quantity, note }) => {
    try {
      const { product, addedBase } = addProductStockIn(
        productId,
        { unitMode, quantity, note },
        user
      );
      setStockInProduct(null);
      setRefreshKey((k) => k + 1);
      showSuccessBanner(
        'Stok berhasil ditambah',
        `${product.name} +${addedBase} ${product.baseUnit} (sekarang ${product.stockBase} ${product.baseUnit})`
      );
    } catch (err) {
      showToast(err.message || 'Gagal menambah stok', 'error');
    }
  };

  const handleCreateProduct = (payload) => {
    const created = createAdminProduct(payload);
    setAddModalOpen(false);
    setRefreshKey((k) => k + 1);
    showSuccessBanner(
      'Produk berhasil disimpan',
      `${created.name} ditambahkan ke daftar produk`
    );
  };

  const triggerPhotoPicker = (productId) => {
    setPhotoTargetId(productId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !photoTargetId) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showToast('Format foto harus JPG atau PNG', 'error');
      return;
    }
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      showToast('Ukuran foto maksimal 2 MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateProductPhoto(photoTargetId, reader.result);
      setRefreshKey((k) => k + 1);
      showToast('Foto produk berhasil diperbarui');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <Toast toast={toast} />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">Stok Produk</h1>
          <p className="text-sm text-muted mt-1">
            Foto yang diunggah akan tampil di menu pelanggan
          </p>
        </div>

        {bannerSuccess ? (
          <div className="rounded-card border border-status-aman-text/40 bg-white px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-status-aman-bg text-status-aman-text flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-ink">{bannerSuccess.title}</p>
              <p className="text-muted">{bannerSuccess.detail}</p>
            </div>
          </div>
        ) : (
          <Button onClick={() => setAddModalOpen(true)}>Tambah Produk</Button>
        )}
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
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

        <div className="relative sm:w-64">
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

      {/* Grid Kartu Stok */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map((product) => {
          const status = getStockStatus(product.stockBase, product.minStockBase);
          const display = formatStockDisplay(product);
          const barPct = Math.min(
            100,
            Math.round((product.stockBase / Math.max(1, product.minStockBase * 2)) * 100)
          );

          const tone =
            status === STOCK_STATUS.AMAN
              ? 'aman'
              : status === STOCK_STATUS.MENIPIS
              ? 'menipis'
              : 'habis';
          const label =
            status === STOCK_STATUS.AMAN
              ? 'Aman'
              : status === STOCK_STATUS.MENIPIS
              ? 'Menipis'
              : 'Habis';
          const barColor =
            status === STOCK_STATUS.AMAN
              ? 'bg-chart-green'
              : status === STOCK_STATUS.MENIPIS
              ? 'bg-accent'
              : 'bg-border';

          return (
            <Card key={product.id} className="flex flex-col justify-between gap-3">
              <div>
                {product.photoUrl ? (
                  <div className="relative h-36 rounded-[14px] overflow-hidden bg-[#F7E8DE] mb-3">
                    <img
                      src={product.photoUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <Badge tone={tone}>{label}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerPhotoPicker(product.id)}
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-primary text-xs font-bold px-3 py-1.5 shadow hover:bg-white"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Ganti foto
                    </button>
                  </div>
                ) : (
                  <div className="relative h-36 rounded-[14px] border border-dashed border-border-strong bg-cream/60 flex flex-col items-center justify-center text-center p-3 mb-3">
                    <div className="absolute top-2.5 left-2.5">
                      <Badge tone={tone}>{label}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerPhotoPicker(product.id)}
                      className="flex flex-col items-center gap-1 text-primary hover:opacity-80"
                    >
                      <Upload className="w-5 h-5" />
                      <span className="text-xs font-bold">Unggah foto</span>
                      <span className="text-[11px] text-muted">
                        JPG/PNG, maks 2 MB
                      </span>
                    </button>
                  </div>
                )}

                <h3 className="text-base font-bold text-ink">{product.name}</h3>
                <p className="text-xs text-muted mt-1">
                  Stok <strong className="text-ink text-sm">{display.mainText}</strong>{' '}
                  {display.equivalentText}
                </p>

                <div className="w-full h-1.5 rounded-full bg-cream overflow-hidden my-2">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{
                      width: `${
                        status === STOCK_STATUS.HABIS ? 0 : Math.max(12, barPct)
                      }%`,
                    }}
                  />
                </div>

                <p className="text-xs text-muted">{display.minText}</p>

                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {(product.variants || []).map((v) => {
                    const porsi = Math.floor(product.stockBase / v.qtyPerPortion);
                    return (
                      <span
                        key={v.id}
                        className="rounded-full bg-cream px-2.5 py-0.5 text-xs text-muted"
                      >
                        {v.variantLabel} · {porsi > 0 ? `${porsi} porsi` : 'Habis'}
                      </span>
                    );
                  })}
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full mt-1"
                onClick={() => setStockInProduct(product)}
              >
                Stok Masuk
              </Button>
            </Card>
          );
        })}
      </div>

      <StockInModal
        open={Boolean(stockInProduct)}
        onClose={() => setStockInProduct(null)}
        product={stockInProduct}
        onSave={handleSaveStockIn}
      />

      <AddProductModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        categories={categories}
        onSave={handleCreateProduct}
      />
    </div>
  );
}

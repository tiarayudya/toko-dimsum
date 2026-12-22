import { useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect } from 'react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Toggle from '../../components/ui/Toggle.jsx';
import Toast from '../../components/ui/Toast.jsx';
import AddUserModal from '../../features/settings/AddUserModal.jsx';
import {
  createUser,
  getSettingsData,
  saveOperationalHours,
  saveOrderHours,
  saveQrisSettings,
  saveShopInfo,
  toggleUserActive,
} from '../../features/settings/settingsApi.js';
import { formatJam, formatTanggal } from '../../lib/format.js';

export default function SettingsPage() {
  const initial = getSettingsData();
  const [users, setUsers] = useState(initial.users);
  const [addUserOpen, setAddUserOpen] = useState(false);

  const [openTime, setOpenTime] = useState(formatJam(initial.todayHours.openTime));
  const [closeTime, setCloseTime] = useState(formatJam(initial.todayHours.closeTime));
  const [isClosed, setIsClosed] = useState(Boolean(initial.todayHours.isClosed));

  const [orderOpenTime, setOrderOpenTime] = useState(
    formatJam(initial.todayHours.orderOpenTime)
  );
  const [orderCloseTime, setOrderCloseTime] = useState(
    formatJam(initial.todayHours.orderCloseTime)
  );

  const [shopAddress, setShopAddress] = useState(initial.shopInfo.shopAddress);
  const [shopWaNumber, setShopWaNumber] = useState(
    initial.shopInfo.shopWaNumber.replace(/^62/, '0')
  );
  const [mapsUrl, setMapsUrl] = useState(initial.shopInfo.mapsUrl);

  const [qrisSettings, setQrisSettings] = useState(initial.qrisSettings);
  const [qrisPreviewUrl, setQrisPreviewUrl] = useState('');
  const qrisFileRef = useRef(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    QRCode.toDataURL(
      '00020101021151440014ID.CO.QRIS.WWW0215ID12345678901235802ID5924ISTANA FROZEN FOOD DIMSUM6006PADANG6304ABCD',
      { width: 160, margin: 1 }
    ).then(setQrisPreviewUrl);
  }, []);

  const handleAddUser = (payload) => {
    createUser(payload);
    setUsers([...getSettingsData().users]);
    setAddUserOpen(false);
    showToast('User berhasil ditambahkan');
  };

  const handleToggleUser = (id) => {
    toggleUserActive(id);
    setUsers([...getSettingsData().users]);
    showToast('Status user diperbarui');
  };

  const handleSaveOpHours = () => {
    try {
      saveOperationalHours({ openTime, closeTime, isClosed });
      showToast('Jam operasional toko disimpan');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveOrderHours = () => {
    try {
      saveOrderHours({ orderOpenTime, orderCloseTime });
      showToast('Jam pesanan online disimpan');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveShopInfo = () => {
    saveShopInfo({ shopAddress, shopWaNumber, mapsUrl });
    showToast('Informasi toko disimpan');
  };

  const handleQrisUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setQrisPreviewUrl(reader.result);
      const updated = saveQrisSettings({ isUploaded: true });
      setQrisSettings(updated);
      showToast('Gambar QRIS berhasil diunggah dan terbaca');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQris = () => {
    saveQrisSettings(qrisSettings);
    showToast('Pengaturan QRIS disimpan');
  };

  return (
    <div className="space-y-5">
      <Toast toast={toast} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">Pengaturan</h1>
          <p className="text-sm text-muted mt-1">{formatTanggal(new Date())}</p>
        </div>
        <Button onClick={() => setAddUserOpen(true)}>Tambah User</Button>
      </div>

      {/* Daftar User */}
      <Card className="p-0 overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border text-ink font-bold">
              <tr>
                <th className="px-6 py-4">Username</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-3.5 font-medium text-ink">{u.username}</td>
                  <td className="px-6 py-3.5 text-ink">
                    {u.role === 'ADMIN' ? 'Admin' : 'Staff'}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge tone={u.isActive ? 'aman' : 'menipis'}>
                      {u.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleUser(u.id)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-border">
          {users.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-ink text-sm">{u.username}</p>
                <p className="text-xs text-muted">
                  {u.role === 'ADMIN' ? 'Admin' : 'Staff'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={u.isActive ? 'aman' : 'menipis'}>
                  {u.isActive ? 'Aktif' : 'Nonaktif'}
                </Badge>
                <button
                  type="button"
                  onClick={() => handleToggleUser(u.id)}
                  className="text-xs font-bold text-primary"
                >
                  Ubah
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Jam Operasional & Jam Pesanan Online */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink">Jam Operasional Toko</h2>
            <label className="flex items-center gap-2 text-xs text-muted">
              <span>Tutup seharian</span>
              <Toggle checked={isClosed} onChange={setIsClosed} />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-muted mb-1">Jam buka</label>
              <input
                type="text"
                value={openTime}
                disabled={isClosed}
                onChange={(e) => setOpenTime(e.target.value)}
                placeholder="12.00"
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white disabled:bg-cream"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Jam tutup</label>
              <input
                type="text"
                value={closeTime}
                disabled={isClosed}
                onChange={(e) => setCloseTime(e.target.value)}
                placeholder="19.00"
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white disabled:bg-cream"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={handleSaveOpHours}>
              Simpan
            </Button>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-bold text-ink">Jam Pesanan Online</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-muted mb-1">Jam buka</label>
              <input
                type="text"
                value={orderOpenTime}
                onChange={(e) => setOrderOpenTime(e.target.value)}
                placeholder="12.00"
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Jam tutup</label>
              <input
                type="text"
                value={orderCloseTime}
                onChange={(e) => setOrderCloseTime(e.target.value)}
                placeholder="18.00"
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={handleSaveOrderHours}>
              Simpan
            </Button>
          </div>
        </Card>
      </div>

      {/* Informasi Toko & QRIS Toko */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-ink">Informasi Toko</h2>
              <p className="text-xs text-muted">
                Tampil di halaman status pesanan dan saat pemesanan ditutup
              </p>
            </div>

            <div>
              <label className="block text-xs text-muted mb-1">Alamat toko</label>
              <textarea
                rows={3}
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-btn border border-border-strong bg-white resize-none"
              />
            </div>

            <div>
              <label className="block text-xs text-muted mb-1">
                Nomor WhatsApp toko
              </label>
              <input
                type="text"
                value={shopWaNumber}
                onChange={(e) => setShopWaNumber(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
              />
            </div>

            <div>
              <label className="block text-xs text-muted mb-1">
                Link Google Maps
              </label>
              <input
                type="url"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button size="sm" onClick={handleSaveShopInfo}>
              Simpan
            </Button>
          </div>
        </Card>

        <Card className="space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-ink">QRIS Toko</h2>
              <p className="text-xs text-muted">
                Dipakai saat pelanggan membayar dengan QRIS
              </p>
            </div>

            <input
              ref={qrisFileRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handleQrisUpload}
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-32 h-32 rounded-[16px] border border-border p-2 bg-white shrink-0 flex items-center justify-center">
                {qrisPreviewUrl && (
                  <img
                    src={qrisPreviewUrl}
                    alt="QRIS Toko"
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="space-y-1.5 text-xs flex-1">
                <p className="text-muted">Status</p>
                <Badge tone="aman">QRIS terbaca</Badge>
                <p className="text-muted pt-1">Merchant</p>
                <p className="font-bold text-ink text-sm">
                  {qrisSettings.merchantName}
                </p>
                <p className="text-muted">NMID: {qrisSettings.nmid}</p>
                <div className="pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => qrisFileRef.current?.click()}
                  >
                    Ganti gambar QRIS
                  </Button>
                </div>
              </div>
            </div>

            <div className="rounded-[14px] bg-cream px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-ink">
                  Nominal otomatis (QRIS dinamis)
                </p>
                <p className="text-xs text-muted">
                  Nominal tagihan otomatis terisi saat QR dipindai pelanggan
                </p>
              </div>
              <Toggle
                checked={qrisSettings.dynamicEnabled}
                onChange={(val) =>
                  setQrisSettings((prev) => ({ ...prev, dynamicEnabled: val }))
                }
              />
            </div>

            <div className="rounded-[12px] bg-status-menipis-bg px-4 py-2.5 flex items-center gap-2 text-xs text-status-menipis-text">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Coba dulu dengan transaksi kecil sebelum dipakai.</span>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button size="sm" onClick={handleSaveQris}>
              Simpan
            </Button>
          </div>
        </Card>
      </div>

      <AddUserModal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onSave={handleAddUser}
      />
    </div>
  );
}

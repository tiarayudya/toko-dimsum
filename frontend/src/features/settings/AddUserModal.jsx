import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Modal from '../../components/ui/Modal.jsx';
import Button from '../../components/ui/Button.jsx';
import Toggle from '../../components/ui/Toggle.jsx';
import { ROLES } from '../../lib/constants.js';

export default function AddUserModal({ open, onClose, onSave }) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState(ROLES.STAFF);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setUsername('');
      setRole(ROLES.STAFF);
      setPassword('');
      setConfirmPassword('');
      setShowPass(false);
      setIsActive(true);
      setError('');
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !username.trim()) {
      setError('Nama lengkap dan username wajib diisi');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    try {
      onSave({ name, username, role, password, isActive });
    } catch (err) {
      setError(err.message || 'Gagal menambah user');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Tambah User" maxWidth="max-w-[500px]">
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Nama lengkap
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Ani Lestari"
            className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Contoh: staff_ani"
            className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
          />
          <p className="text-[11px] text-muted mt-1">Dipakai untuk masuk ke sistem</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink mb-1.5">Role</label>
          <div className="flex gap-2 mb-2">
            {[
              { key: ROLES.STAFF, label: 'Staff' },
              { key: ROLES.ADMIN, label: 'Admin' },
            ].map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRole(r.key)}
                className={`px-5 min-h-[38px] rounded-full text-xs font-bold border transition ${
                  role === r.key
                    ? 'bg-primary border-primary text-white'
                    : 'bg-white border-border-strong text-ink'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="rounded-[12px] bg-cream px-3.5 py-2.5 text-xs">
            <p className="font-bold text-ink">
              {role === ROLES.STAFF ? 'Staff' : 'Admin'}
            </p>
            <p className="text-muted">
              {role === ROLES.STAFF
                ? 'Terima pesanan, kasir, dan kelola stok produk'
                : 'Pantau dashboard, laporan, kelola produk, user, dan pengaturan toko'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full min-h-[44px] pl-3.5 pr-10 rounded-btn border border-border-strong bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                aria-label="Lihat password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Konfirmasi password
            </label>
            <input
              type={showPass ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password"
              className="w-full min-h-[44px] px-3.5 rounded-btn border border-border-strong bg-white"
            />
          </div>
        </div>

        <div className="rounded-[14px] bg-cream px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-ink">Akun aktif</p>
            <p className="text-xs text-muted">User bisa masuk ke sistem</p>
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
          <Button type="submit">Simpan User</Button>
        </div>
      </form>
    </Modal>
  );
}

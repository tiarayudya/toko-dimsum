import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../lib/constants.js';

export default function StaffLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      login({ username, password, expectedRole: ROLES.STAFF });
      navigate('/staff/pesanan', { replace: true });
    } catch (err) {
      setError(err.message || 'Login gagal');
    }
  };

  return (
    <div className="min-h-[100dvh] grid grid-cols-1 md:grid-cols-2 bg-cream">
      {/* Panel kiri merah bata */}
      <div className="bg-primary text-white flex flex-col items-center justify-center px-6 py-10 md:py-16 text-center">
        <img
          src="/logo.png"
          alt="Logo Istana Frozen Food & Dimsum"
          className="w-28 h-28 md:w-40 md:h-40 object-contain mb-4"
        />
        <h1 className="text-xl md:text-2xl font-bold">
          Istana Frozen Food &amp; Dimsum
        </h1>
        <p className="text-sm text-white/90 mt-2">
          Pantau penjualan dan stok dengan mudah.
        </p>
      </div>

      {/* Panel kanan form login */}
      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[400px] bg-white rounded-card border border-border p-7 shadow-sm">
          <h2 className="text-2xl font-bold text-ink mb-6">Masuk</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="staff-username"
              label="Username"
              placeholder="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
            <Input
              id="staff-password"
              label="Password"
              type="password"
              placeholder="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            {error && (
              <p className="text-xs font-medium text-status-habis-text bg-status-habis-bg rounded-btn px-3 py-2">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full mt-2">
              Masuk
            </Button>
          </form>

          <p className="text-xs text-muted text-center mt-5">
            Demo akun Staff: <strong>staff_ani</strong> (password bebas)
          </p>
        </div>
      </div>
    </div>
  );
}

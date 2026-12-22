import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, Box, LogOut, Menu, Receipt, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { getStaffOrdersCount } from '../features/staff-orders/staffOrdersApi.js';
import { usePolling } from '../hooks/usePolling.js';

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(() => getStaffOrdersCount());

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  usePolling(() => {
    setPendingCount(getStaffOrdersCount());
  }, 10000);

  const handleLogout = () => {
    logout();
    navigate('/staff/login', { replace: true });
  };

  const navItems = [
    {
      to: '/staff/pesanan',
      label: 'Pesanan Masuk',
      icon: Bell,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { to: '/staff/kasir', label: 'Kasir', icon: Receipt },
    { to: '/staff/stok', label: 'Stok Produk', icon: Box },
  ];

  const initial = (user?.name || 'S').charAt(0).toUpperCase();

  return (
    <div className="min-h-[100dvh] bg-cream text-ink flex flex-col">
      {/* Top Bar */}
      <header className="bg-ink text-white sticky top-0 z-30">
        <div className="w-full px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <div className="leading-tight">
              <div className="text-sm font-bold text-accent">Istana</div>
              <div className="text-xs text-white/80">Frozen Food &amp; Dimsum</div>
            </div>
          </div>

          {/* Desktop & Tablet Nav */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-4 py-2 rounded-btn text-sm font-medium transition ${
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:inline">{item.label}</span>
                  {item.badge && (
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent text-ink text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right User + Logout (Desktop/Tablet) & Hamburger (Mobile) */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2.5">
              <span className="text-xs text-white/80">{user?.name || 'Staff'}</span>
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                {initial}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                aria-label="Keluar"
                className="w-9 h-9 rounded-btn text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
              className="md:hidden w-11 h-11 rounded-btn flex items-center justify-center text-white hover:bg-white/10"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 md:hidden flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="w-72 bg-ink text-white h-full p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                    {initial}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{user?.name || 'Staff'}</div>
                    <div className="text-xs text-white/70">Staff Kasir</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-4 min-h-[44px] rounded-btn text-sm font-medium transition ${
                          isActive
                            ? 'bg-primary text-white'
                            : 'text-white/80 hover:bg-white/10'
                        }`
                      }
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent text-ink text-xs font-bold">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 min-h-[44px] rounded-btn text-sm font-medium text-white/80 hover:bg-white/10 w-full"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 w-full px-4 md:px-8 py-6">
        <Outlet />
      </main>
    </div>
  );
}

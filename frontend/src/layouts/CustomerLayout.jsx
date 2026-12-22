import { Outlet } from 'react-router-dom';

export default function CustomerLayout() {
  return (
    <div className="min-h-[100dvh] bg-cream text-ink">
      <Outlet />
    </div>
  );
}

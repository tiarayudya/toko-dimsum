import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart2, Box, Calendar, FileText } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import SalesBarChart from '../../components/charts/SalesBarChart.jsx';
import PaymentDonut from '../../components/charts/PaymentDonut.jsx';
import TopProductsBars from '../../components/charts/TopProductsBars.jsx';
import { getDashboardData } from '../../features/dashboard/dashboardApi.js';
import { STOCK_STATUS } from '../../lib/constants.js';
import { formatRupiah, formatTanggal, getWibParts } from '../../lib/format.js';

function getDaysAgoStr(daysAgo) {
  const todayStr = getWibParts(new Date()).dateStr;
  const d = new Date(`${todayStr}T12:00:00+07:00`);
  d.setDate(d.getDate() - daysAgo);
  return getWibParts(d).dateStr;
}

export default function DashboardPage() {
  const todayStr = getWibParts(new Date()).dateStr;
  const [fromStr, setFromStr] = useState(() => getDaysAgoStr(6));
  const [toStr, setToStr] = useState(() => todayStr);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const handlePointerDown = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [pickerOpen]);

  const data = useMemo(() => getDashboardData(fromStr, toStr), [fromStr, toStr]);

  const applyPreset = (days) => {
    setFromStr(getDaysAgoStr(days - 1));
    setToStr(todayStr);
    setPickerOpen(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-ink">Dashboard</h1>
        <p className="text-sm text-muted mt-1">{formatTanggal(new Date())}</p>
      </div>

      {/* Banner Sambutan */}
      <div className="relative bg-primary text-white rounded-card px-6 sm:px-8 py-6 sm:py-7 mt-2 flex items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold leading-tight">
            Selamat Datang, Admin
          </h2>
          <p className="text-sm sm:text-base text-white/90 mt-1.5">
            {data.bannerSubtitle}
          </p>
        </div>
        <img
          src="/logo.png"
          alt="Logo"
          className="w-28 h-28 sm:w-40 sm:h-40 md:w-44 md:h-44 -my-8 object-contain shrink-0 animate-float-slow drop-shadow-md"
        />
      </div>

      {/* Filter Rentang Tanggal */}
      <div ref={pickerRef} className="relative inline-block">
        <button
          type="button"
          onClick={() => setPickerOpen((o) => !o)}
          className="inline-flex items-center gap-2.5 min-h-[44px] px-4 rounded-full bg-white border border-border-strong text-sm font-medium text-ink hover:border-primary transition"
        >
          <Calendar className="w-4 h-4 text-primary" />
          <span>{data.rangeLabel}</span>
        </button>

        {pickerOpen && (
          <div className="absolute left-0 mt-2 z-30 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-card border border-border shadow-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '7 Hari', days: 7 },
                { label: '14 Hari', days: 14 },
                { label: '30 Hari', days: 30 },
              ].map((p) => (
                <button
                  key={p.days}
                  type="button"
                  onClick={() => applyPreset(p.days)}
                  className="px-3 py-1.5 rounded-full bg-cream text-xs font-bold text-ink hover:bg-primary hover:text-white transition"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-muted block mb-1">Dari</label>
                <input
                  type="date"
                  max={toStr}
                  value={fromStr}
                  onChange={(e) => setFromStr(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-btn border border-border-strong text-xs"
                />
              </div>
              <div>
                <label className="text-muted block mb-1">Sampai</label>
                <input
                  type="date"
                  min={fromStr}
                  max={todayStr}
                  value={toStr}
                  onChange={(e) => setToStr(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-btn border border-border-strong text-xs"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4 Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-card bg-primary text-white p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-white/15 flex items-center justify-center shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-white/85">Penjualan</p>
            <p className="text-xl font-bold mt-0.5">{formatRupiah(data.totalSales)}</p>
          </div>
        </div>

        <div className="rounded-card bg-[#FCECE7] border border-border p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-white flex items-center justify-center text-primary shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted">Laba kasar</p>
            <p className="text-xl font-bold text-ink mt-0.5">
              {formatRupiah(data.grossProfit)}
            </p>
          </div>
        </div>

        <div className="rounded-card bg-[#FFF3CC] border border-border p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-white flex items-center justify-center text-status-menipis-text shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted">Transaksi</p>
            <p className="text-xl font-bold text-ink mt-0.5">
              {data.totalTransactions}
            </p>
          </div>
        </div>

        <div className="rounded-card bg-white border border-border p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-[#FCECE7] flex items-center justify-center text-primary shrink-0">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted">Stok menipis</p>
            <p className="text-xl font-bold text-ink mt-0.5">
              {data.lowStockCount} item
            </p>
          </div>
        </div>
      </div>

      {/* Grafik & Daftar */}
      <div className="rounded-card border border-border bg-white/60 p-4 sm:p-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <SalesBarChart
              data={data.dailySales}
              rangeLabel={data.rangeLabel}
              totalSales={data.totalSales}
            />
          </div>
          <div className="lg:col-span-5">
            <PaymentDonut {...data.paymentMethodStats} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <TopProductsBars products={data.topProducts} />
          </div>

          <div className="lg:col-span-5 bg-white rounded-card border border-border p-5">
            <h3 className="text-base font-bold text-ink mb-4">Perlu restock</h3>
            {data.restockList.length === 0 ? (
              <p className="text-sm text-muted py-4">Semua stok produk aman.</p>
            ) : (
              <div className="divide-y divide-border">
                {data.restockList.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <span className="text-sm font-medium text-ink">{item.name}</span>
                    {item.status === STOCK_STATUS.HABIS ? (
                      <Badge tone="habis">Habis</Badge>
                    ) : (
                      <Badge tone="menipis">
                        Menipis · {item.display.mainText}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

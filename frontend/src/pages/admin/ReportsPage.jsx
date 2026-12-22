import { useMemo, useState } from 'react';
import { BarChart2, FileText } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Chip from '../../components/ui/Chip.jsx';
import Button from '../../components/ui/Button.jsx';
import {
  exportReportsCsv,
  getReportsData,
} from '../../features/reports/reportsApi.js';
import { formatRupiah, formatTanggal } from '../../lib/format.js';

export default function ReportsPage() {
  const [period, setPeriod] = useState('MINGGUAN');
  const data = useMemo(() => getReportsData(period), [period]);

  return (
    <div className="space-y-5">
      {/* Header + Tombol Ekspor */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">Laporan</h1>
          <p className="text-sm text-muted mt-1">{formatTanggal(new Date())}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" onClick={() => exportReportsCsv(period)}>
            Ekspor Excel
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            Ekspor PDF
          </Button>
        </div>
      </div>

      {/* Filter Periode */}
      <div className="flex items-center gap-2">
        {[
          { key: 'HARIAN', label: 'Harian' },
          { key: 'MINGGUAN', label: 'Mingguan' },
          { key: 'BULANAN', label: 'Bulanan' },
        ].map((p) => (
          <Chip
            key={p.key}
            active={period === p.key}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
          </Chip>
        ))}
      </div>

      {/* 3 Kartu Ringkasan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-[#FCECE7] text-primary flex items-center justify-center shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted">Total penjualan</p>
            <p className="text-xl font-bold text-ink mt-0.5">
              {formatRupiah(data.totalSales)}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-[#FCECE7] text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted">Jumlah transaksi</p>
            <p className="text-xl font-bold text-ink mt-0.5">
              {data.totalTransactions}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-[14px] bg-[#FCECE7] text-primary flex items-center justify-center shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted">Laba kasar</p>
            <p className="text-xl font-bold text-ink mt-0.5">
              {formatRupiah(data.grossProfit)}
            </p>
          </div>
        </Card>
      </div>

      {/* Tabel Riwayat Transaksi (Desktop/Tablet) & Kartu (Mobile E.12) */}
      <Card className="p-0 overflow-hidden">
        {data.transactions.length === 0 ? (
          <p className="text-sm text-muted text-center py-10">
            Belum ada transaksi selesai pada periode ini.
          </p>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-border text-ink font-bold">
                  <tr>
                    <th className="px-6 py-4">Waktu</th>
                    <th className="px-6 py-4">Metode</th>
                    <th className="px-6 py-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-cream/40">
                      <td className="px-6 py-4 text-ink">{t.waktu}</td>
                      <td className="px-6 py-4 text-ink">{t.metode}</td>
                      <td className="px-6 py-4 text-right font-medium text-ink">
                        {formatRupiah(t.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-border">
              {data.transactions.map((t) => (
                <div key={t.id} className="p-4 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Waktu</span>
                    <span className="font-medium text-ink">{t.waktu}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Metode</span>
                    <span className="text-ink">{t.metode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Total</span>
                    <span className="font-bold text-primary">
                      {formatRupiah(t.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

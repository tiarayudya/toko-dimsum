import { ORDER_STATUS, PAYMENT_METHOD } from '../../lib/constants.js';
import { getWibParts } from '../../lib/format.js';
import { getMockDb } from '../../lib/mockDb.js';
import { getCostSnapshot } from '../dashboard/dashboardApi.js';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatShortTime(iso) {
  const p = getWibParts(iso);
  return `${p.day} ${MONTHS_SHORT[p.month - 1]}, ${String(p.hour).padStart(
    2,
    '0'
  )}.${String(p.minute).padStart(2, '0')}`;
}

export function getReportsData(period = 'MINGGUAN') {
  const db = getMockDb();
  const todayStr = getWibParts(new Date()).dateStr;
  const daysBack = period === 'HARIAN' ? 0 : period === 'MINGGUAN' ? 6 : 29;

  const startDate = new Date(`${todayStr}T00:00:00+07:00`);
  startDate.setDate(startDate.getDate() - daysBack);
  const fromStr = getWibParts(startDate).dateStr;

  const completed = (db.orders || [])
    .filter((o) => o.status === ORDER_STATUS.SELESAI)
    .filter((o) => {
      const d = getWibParts(o.paidAt || o.createdAt).dateStr;
      return d >= fromStr && d <= todayStr;
    })
    .sort((a, b) => new Date(b.paidAt || b.createdAt) - new Date(a.paidAt || a.createdAt));

  const totalSales = completed.reduce((s, o) => s + o.total, 0);
  const totalTransactions = completed.length;

  let grossProfit = 0;
  for (const o of completed) {
    for (const it of o.items || []) {
      const cost = getCostSnapshot(db, it);
      if (cost !== null) {
        grossProfit += (it.priceSnapshot - cost) * it.qty;
      }
    }
  }

  const transactions = completed.map((o) => ({
    id: o.id,
    waktu: formatShortTime(o.paidAt || o.createdAt),
    metode:
      o.paymentMethod === PAYMENT_METHOD.TRANSFER_QRIS
        ? 'Transfer/QRIS'
        : 'Cash',
    total: o.total,
  }));

  return {
    totalSales,
    totalTransactions,
    grossProfit,
    transactions,
  };
}

export function exportReportsCsv(period = 'MINGGUAN') {
  const { transactions } = getReportsData(period);
  const header = 'Waktu,Metode,Total\n';
  const rows = transactions
    .map((t) => `"${t.waktu}","${t.metode}",${t.total}`)
    .join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `laporan-penjualan-${period.toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

import { ORDER_STATUS, PAYMENT_METHOD, STOCK_STATUS } from '../../lib/constants.js';
import { getWibParts } from '../../lib/format.js';
import { getMockDb } from '../../lib/mockDb.js';
import { formatStockDisplay, getStockStatus } from '../stock/stockApi.js';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatShortDate(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}

function getDateRangeArray(fromStr, toStr) {
  const list = [];
  const cur = new Date(`${fromStr}T12:00:00+07:00`);
  const end = new Date(`${toStr}T12:00:00+07:00`);
  while (cur <= end) {
    list.push(getWibParts(cur).dateStr);
    cur.setDate(cur.getDate() + 1);
  }
  return list;
}

export function getCostSnapshot(db, item) {
  if (typeof item.costSnapshot === 'number') return item.costSnapshot;
  for (const p of db.products || []) {
    const v = (p.variants || []).find((vr) => vr.id === item.menuItemId);
    if (v && typeof v.cost === 'number') return v.cost;
  }
  return null;
}

export function getDashboardData(fromStr, toStr) {
  const db = getMockDb();
  const completedOrders = (db.orders || []).filter(
    (o) => o.status === ORDER_STATUS.SELESAI
  );

  // Filter berdasarkan rentang tanggal WIB
  const inRange = completedOrders.filter((o) => {
    const d = getWibParts(o.paidAt || o.createdAt).dateStr;
    return d >= fromStr && d <= toStr;
  });

  const totalSales = inRange.reduce((s, o) => s + o.total, 0);
  const totalTransactions = inRange.length;

  let grossProfit = 0;
  for (const o of inRange) {
    for (const it of o.items || []) {
      const cost = getCostSnapshot(db, it);
      if (cost !== null) {
        grossProfit += (it.priceSnapshot - cost) * it.qty;
      }
    }
  }

  // Perbandingan hari ini vs kemarin (E.6)
  const todayStr = getWibParts(new Date()).dateStr;
  const yestDate = new Date(`${todayStr}T12:00:00+07:00`);
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterdayStr = getWibParts(yestDate).dateStr;

  const todaySales = completedOrders
    .filter((o) => getWibParts(o.paidAt || o.createdAt).dateStr === todayStr)
    .reduce((s, o) => s + o.total, 0);
  const yesterdaySales = completedOrders
    .filter((o) => getWibParts(o.paidAt || o.createdAt).dateStr === yesterdayStr)
    .reduce((s, o) => s + o.total, 0);

  let bannerSubtitle = 'Ringkasan penjualan hari ini berjalan normal.';
  if (yesterdaySales > 0) {
    const diffPct = Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100);
    if (diffPct >= 0) {
      bannerSubtitle = `Penjualan hari ini naik ${diffPct}% dibanding kemarin.`;
    } else {
      bannerSubtitle = `Penjualan hari ini turun ${Math.abs(diffPct)}% dibanding kemarin.`;
    }
  }

  // Data grafik batang per hari
  const dates = getDateRangeArray(fromStr, toStr);
  const dailySales = dates.map((dStr) => {
    const dayTotal = inRange
      .filter((o) => getWibParts(o.paidAt || o.createdAt).dateStr === dStr)
      .reduce((s, o) => s + o.total, 0);
    return {
      dateStr: dStr,
      dayLabel: String(Number(dStr.split('-')[2])),
      total: dayTotal,
    };
  });

  // Metode bayar
  const cashOrders = inRange.filter((o) => o.paymentMethod === PAYMENT_METHOD.CASH);
  const qrisOrders = inRange.filter(
    (o) => o.paymentMethod === PAYMENT_METHOD.TRANSFER_QRIS
  );
  const paymentMethodStats = {
    cashCount: cashOrders.length,
    cashTotal: cashOrders.reduce((s, o) => s + o.total, 0),
    qrisCount: qrisOrders.length,
    qrisTotal: qrisOrders.reduce((s, o) => s + o.total, 0),
  };

  // Produk terlaris
  const productQtyMap = {};
  for (const o of inRange) {
    for (const it of o.items || []) {
      productQtyMap[it.nameSnapshot] =
        (productQtyMap[it.nameSnapshot] || 0) + it.qty;
    }
  }
  const topProducts = Object.entries(productQtyMap)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Perlu restock (selalu kondisi stok saat ini)
  const restockList = (db.products || [])
    .filter((p) => p.isActive)
    .map((p) => ({
      id: p.id,
      name: p.name,
      status: getStockStatus(p.stockBase, p.minStockBase),
      display: formatStockDisplay(p),
    }))
    .filter(
      (p) => p.status === STOCK_STATUS.MENIPIS || p.status === STOCK_STATUS.HABIS
    );

  return {
    rangeLabel: `${formatShortDate(fromStr)} – ${formatShortDate(toStr)}`,
    totalSales,
    grossProfit,
    totalTransactions,
    lowStockCount: restockList.length,
    bannerSubtitle,
    dailySales,
    paymentMethodStats,
    topProducts,
    restockList,
  };
}

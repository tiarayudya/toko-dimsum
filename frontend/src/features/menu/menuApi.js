import { getMockDb } from '../../lib/mockDb.js';
import { getWibParts } from '../../lib/format.js';

function timeToMinutes(t) {
  if (!t) return 0;
  const [h, m] = String(t).replace('.', ':').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Menghitung status pemesanan online saat ini berdasarkan jam server (WIB) di mockDb.
 */
export function getPublicStoreStatus(now = new Date()) {
  const db = getMockDb();
  const { dateStr, hour, minute } = getWibParts(now);
  const nowMinutes = hour * 60 + minute;

  const tomorrowDate = new Date(`${dateStr}T12:00:00+07:00`);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = getWibParts(tomorrowDate).dateStr;

  const todayHours = db.storeHours?.[dateStr] || null;
  const tomorrowHours = db.storeHours?.[tomorrowStr] || null;

  if (!todayHours || todayHours.isClosed) {
    return {
      isOpenForOrders: false,
      isClosedAllDay: true,
      reason: 'NOT_SET_OR_CLOSED',
      today: todayHours,
      tomorrow: tomorrowHours && !tomorrowHours.isClosed ? tomorrowHours : null,
      todayDateStr: dateStr,
      tomorrowDateStr: tomorrowStr,
    };
  }

  const orderOpenMin = timeToMinutes(todayHours.orderOpenTime);
  const orderCloseMin = timeToMinutes(todayHours.orderCloseTime);

  if (nowMinutes < orderOpenMin) {
    return {
      isOpenForOrders: false,
      isClosedAllDay: false,
      reason: 'BEFORE_ORDER_HOURS',
      today: todayHours,
      tomorrow: tomorrowHours && !tomorrowHours.isClosed ? tomorrowHours : null,
      todayDateStr: dateStr,
      tomorrowDateStr: tomorrowStr,
    };
  }

  if (nowMinutes >= orderCloseMin) {
    return {
      isOpenForOrders: false,
      isClosedAllDay: false,
      reason: 'AFTER_ORDER_HOURS',
      today: todayHours,
      tomorrow: tomorrowHours && !tomorrowHours.isClosed ? tomorrowHours : null,
      todayDateStr: dateStr,
      tomorrowDateStr: tomorrowStr,
    };
  }

  return {
    isOpenForOrders: true,
    isClosedAllDay: false,
    reason: 'OPEN',
    today: todayHours,
    tomorrow: tomorrowHours && !tomorrowHours.isClosed ? tomorrowHours : null,
    todayDateStr: dateStr,
    tomorrowDateStr: tomorrowStr,
  };
}

export function getPublicShopInfo() {
  const db = getMockDb();
  return db.shopInfo;
}

/**
 * Mengambil daftar varian menu aktif beserta stok produk induknya.
 */
export function getPublicMenu() {
  const db = getMockDb();
  const categories = [...(db.categories || [])].sort((a, b) => a.sortOrder - b.sortOrder);

  const items = [];
  for (const product of db.products || []) {
    if (!product.isActive) continue;
    for (const variant of product.variants || []) {
      if (!variant.isActive) continue;
      items.push({
        id: variant.id,
        productId: product.id,
        name: product.name,
        variantLabel: variant.variantLabel,
        categoryId: product.categoryId,
        categoryName: product.categoryName,
        photoUrl: product.photoUrl,
        qtyPerPortion: variant.qtyPerPortion,
        price: variant.price,
        stockBase: product.stockBase,
        isBestSeller: Boolean(variant.isBestSeller),
        sortOrder: variant.sortOrder || 0,
      });
    }
  }

  return { categories, items };
}

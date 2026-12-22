import { ORDER_SOURCE, ORDER_STATUS } from '../../lib/constants.js';
import { createNewPublicToken, getMockDb, saveMockDb } from '../../lib/mockDb.js';
import { normalizeWaPhone } from '../../lib/validators.js';
import { getPublicStoreStatus } from '../menu/menuApi.js';

/**
 * Membuat pesanan online baru (simulasi POST /api/public/orders).
 */
export function createPublicOrder({ customerName, customerPhone, pickupAt, note, items }) {
  const status = getPublicStoreStatus();
  if (!status.isOpenForOrders) {
    const err = new Error('Pemesanan online sedang tutup');
    err.code = 'STORE_CLOSED';
    throw err;
  }

  if (!items || items.length === 0) {
    const err = new Error('Keranjang masih kosong');
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  const db = getMockDb();

  // Validasi total kebutuhan stok per produk induk (E.3)
  const needByProduct = {};
  for (const it of items) {
    needByProduct[it.productId] =
      (needByProduct[it.productId] || 0) + it.qty * it.qtyPerPortion;
  }

  for (const [productIdStr, needQty] of Object.entries(needByProduct)) {
    const product = db.products.find((p) => p.id === Number(productIdStr));
    if (!product || product.stockBase < needQty) {
      const err = new Error(
        `Stok ${product ? product.name : 'produk'} tidak mencukupi`
      );
      err.code = 'STOCK_INSUFFICIENT';
      throw err;
    }
  }

  const nextSeq = (db.orderSeq || 0) + 1;
  const code = `#PM-${String(nextSeq).padStart(4, '0')}`;
  const publicToken = createNewPublicToken();
  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);

  const order = {
    id: nextSeq,
    code,
    publicToken,
    source: ORDER_SOURCE.ONLINE,
    status: ORDER_STATUS.MENUNGGU,
    customerName: customerName.trim(),
    customerPhone: normalizeWaPhone(customerPhone),
    pickupAt,
    note: (note || '').trim(),
    total,
    createdAt: new Date().toISOString(),
    items: items.map((it) => ({
      menuItemId: it.menuItemId,
      productId: it.productId,
      nameSnapshot: it.name,
      qty: it.qty,
      qtyBase: it.qty * it.qtyPerPortion,
      priceSnapshot: it.price,
      subtotal: it.price * it.qty,
    })),
  };

  db.orderSeq = nextSeq;
  db.orders = [order, ...(db.orders || [])];
  saveMockDb(db);

  return order;
}

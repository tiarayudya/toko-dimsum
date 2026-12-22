import { ORDER_SOURCE, ORDER_STATUS, STOCK_MOVEMENT_TYPE } from '../../lib/constants.js';
import { getMockDb, saveMockDb } from '../../lib/mockDb.js';

/**
 * Mencatat transaksi kasir langsung (status langsung SELESAI dan kurangi stok).
 */
export function createPosTransaction({ items, paymentMethod, paidAmount }, staffUser) {
  if (!items || items.length === 0) {
    throw new Error('Keranjang kasir masih kosong');
  }

  const db = getMockDb();

  // Hitung kebutuhan stok lintas varian per produk induk (E.3)
  const needByProduct = {};
  for (const it of items) {
    needByProduct[it.productId] =
      (needByProduct[it.productId] || 0) + it.qty * it.qtyPerPortion;
  }

  for (const [productIdStr, needQty] of Object.entries(needByProduct)) {
    const product = db.products.find((p) => p.id === Number(productIdStr));
    if (!product || product.stockBase < needQty) {
      throw new Error(
        `Stok ${product ? product.name : 'produk'} tidak mencukupi`
      );
    }
  }

  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  let finalPaid = total;
  let changeAmount = 0;

  if (paymentMethod === 'CASH') {
    finalPaid = Number(paidAmount) || 0;
    if (finalPaid < total) {
      throw new Error('Uang diterima kurang dari total tagihan');
    }
    changeAmount = finalPaid - total;
  }

  const nextSeq = (db.orderSeq || 0) + 1;
  const code = `#KS-${String(nextSeq).padStart(4, '0')}`;
  const nowIso = new Date().toISOString();

  const order = {
    id: nextSeq,
    code,
    publicToken: null,
    source: ORDER_SOURCE.KASIR,
    status: ORDER_STATUS.SELESAI,
    customerName: 'Pelanggan Kasir',
    customerPhone: null,
    pickupAt: null,
    note: '',
    total,
    paymentMethod,
    paidAmount: finalPaid,
    changeAmount,
    paidAt: nowIso,
    completedBy: staffUser?.name || 'Staff',
    createdAt: nowIso,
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

  // Kurangi stok dan catat stock_movements
  const movements = db.stockMovements || [];
  for (const [productIdStr, needQty] of Object.entries(needByProduct)) {
    const product = db.products.find((p) => p.id === Number(productIdStr));
    product.stockBase -= needQty;
    movements.unshift({
      id: Date.now() + Math.random(),
      productId: product.id,
      type: STOCK_MOVEMENT_TYPE.SALE,
      qtyBase: -needQty,
      stockAfter: product.stockBase,
      orderId: order.id,
      note: `Transaksi kasir ${code}`,
      createdBy: staffUser?.name || 'Staff',
      createdAt: nowIso,
    });
  }

  db.orderSeq = nextSeq;
  db.orders = [order, ...(db.orders || [])];
  db.stockMovements = movements;
  saveMockDb(db);

  return order;
}

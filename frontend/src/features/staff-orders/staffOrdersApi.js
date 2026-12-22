import { ORDER_SOURCE, ORDER_STATUS, STOCK_MOVEMENT_TYPE } from '../../lib/constants.js';
import { formatJam } from '../../lib/format.js';
import { getMockDb, saveMockDb } from '../../lib/mockDb.js';

export function getStaffOrders(statusFilter = 'ALL') {
  const db = getMockDb();
  const onlineOrders = (db.orders || []).filter(
    (o) => o.source === ORDER_SOURCE.ONLINE
  );

  const counts = {
    ALL: onlineOrders.length,
    MENUNGGU: onlineOrders.filter((o) => o.status === ORDER_STATUS.MENUNGGU).length,
    DIPROSES: onlineOrders.filter((o) => o.status === ORDER_STATUS.DIPROSES).length,
    SELESAI: onlineOrders.filter((o) => o.status === ORDER_STATUS.SELESAI).length,
  };

  const orders =
    statusFilter === 'ALL'
      ? onlineOrders
      : onlineOrders.filter((o) => o.status === statusFilter);

  return { orders, counts };
}

export function getStaffOrdersCount() {
  const db = getMockDb();
  return (db.orders || []).filter(
    (o) => o.source === ORDER_SOURCE.ONLINE && o.status === ORDER_STATUS.MENUNGGU
  ).length;
}

/**
 * Konfirmasi pesanan online: cek & kurangi stok, catat stock_movements, ubah ke DIPROSES,
 * dan kembalikan waUrl sesuai format E.4.
 */
export function confirmStaffOrder(orderId, staffUser) {
  const db = getMockDb();
  const order = (db.orders || []).find((o) => o.id === orderId);
  if (!order) throw new Error('Pesanan tidak ditemukan');
  if (order.status !== ORDER_STATUS.MENUNGGU) {
    throw new Error('Pesanan sudah dikonfirmasi sebelumnya');
  }

  // Hitung total kebutuhan per produk induk (E.3)
  const needByProduct = {};
  for (const it of order.items) {
    needByProduct[it.productId] = (needByProduct[it.productId] || 0) + it.qtyBase;
  }

  for (const [productIdStr, needQty] of Object.entries(needByProduct)) {
    const product = db.products.find((p) => p.id === Number(productIdStr));
    if (!product || product.stockBase < needQty) {
      throw new Error(
        `Stok ${product ? product.name : 'produk'} tidak mencukupi untuk konfirmasi`
      );
    }
  }

  // Kurangi stok & catat riwayat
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
      note: `Pesanan online ${order.code}`,
      createdBy: staffUser?.name || 'Staff',
      createdAt: new Date().toISOString(),
    });
  }

  order.status = ORDER_STATUS.DIPROSES;
  order.confirmedBy = staffUser?.name || 'Staff';
  order.confirmedAt = new Date().toISOString();

  db.stockMovements = movements;
  saveMockDb(db);

  const pickupTime = formatJam(
    new Date(order.pickupAt).toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
    })
  );
  const statusLink = `${window.location.origin}/pesanan/${order.publicToken}`;
  const msg = `Halo ${order.customerName}, pesanan ${order.code} di Istana Frozen Food & Dimsum sudah dikonfirmasi.\nSilakan ambil hari ini jam ${pickupTime}. Detail pesanan: ${statusLink}`;
  const waUrl = `https://wa.me/${order.customerPhone}?text=${encodeURIComponent(msg)}`;

  return { order, waUrl };
}

/**
 * Selesaikan pesanan online dan catat pembayaran.
 */
export function completeStaffOrder(orderId, { paymentMethod, paidAmount }, staffUser) {
  const db = getMockDb();
  const order = (db.orders || []).find((o) => o.id === orderId);
  if (!order) throw new Error('Pesanan tidak ditemukan');
  if (order.status !== ORDER_STATUS.DIPROSES) {
    throw new Error('Pesanan belum berstatus Diproses');
  }

  let finalPaid = order.total;
  let changeAmount = 0;

  if (paymentMethod === 'CASH') {
    finalPaid = Number(paidAmount) || 0;
    if (finalPaid < order.total) {
      throw new Error('Uang diterima kurang dari total tagihan');
    }
    changeAmount = finalPaid - order.total;
  }

  order.status = ORDER_STATUS.SELESAI;
  order.paymentMethod = paymentMethod;
  order.paidAmount = finalPaid;
  order.changeAmount = changeAmount;
  order.paidAt = new Date().toISOString();
  order.completedBy = staffUser?.name || 'Staff';

  saveMockDb(db);
  return order;
}

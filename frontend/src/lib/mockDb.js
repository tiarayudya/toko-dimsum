import { ORDER_SOURCE, ORDER_STATUS } from './constants.js';
import { getWibParts } from './format.js';

// State disimpan di memori saja (tidak memakai localStorage) agar selalu reset saat halaman dimuat ulang.
let memoryDb = null;

function addDaysDateStr(baseDateStr, days) {
  const d = new Date(`${baseDateStr}T12:00:00+07:00`);
  d.setDate(d.getDate() + days);
  return getWibParts(d).dateStr;
}

function generateRandomToken(len = 21) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function createInitialDb() {
  const todayStr = getWibParts(new Date()).dateStr;
  const tomorrowStr = addDaysDateStr(todayStr, 1);

  const dayMinus = (n) => {
    const dStr = addDaysDateStr(todayStr, -n);
    return `${dStr}T12:30:00+07:00`;
  };

  return {
    users: [
      { id: 1, name: 'Admin Toko', username: 'admin_toko', role: 'ADMIN', isActive: true },
      { id: 2, name: 'Staff Ani', username: 'staff_ani', role: 'STAFF', isActive: true },
      { id: 3, name: 'Staff Dedi', username: 'staff_dedi', role: 'STAFF', isActive: false },
    ],
    qrisSettings: {
      isUploaded: true,
      merchantName: 'Istana Frozen Food & AA Dimsum',
      nmid: 'ID1234567890123',
      dynamicEnabled: true,
    },
    categories: [
      { id: 1, name: 'Kukus', sortOrder: 1 },
      { id: 2, name: 'Goreng', sortOrder: 2 },
      { id: 3, name: 'Lainnya', sortOrder: 3 },
    ],
    products: [
      {
        id: 1,
        name: 'Dimsum Ayam Mini',
        categoryId: 1,
        categoryName: 'Kukus',
        photoUrl: null,
        baseUnit: 'pcs',
        stockUnitName: 'kotak',
        unitsPerStockUnit: 20,
        stockBase: 45,
        minStockBase: 15,
        isActive: true,
        variants: [
          {
            id: 101,
            productId: 1,
            name: 'Dimsum Ayam Mini',
            variantLabel: 'Isi 5',
            qtyPerPortion: 5,
            price: 15000,
            cost: 9000,
            isBestSeller: true,
            isActive: true,
            sortOrder: 1,
          },
          {
            id: 102,
            productId: 1,
            name: 'Dimsum Ayam Mini',
            variantLabel: 'Isi 7',
            qtyPerPortion: 7,
            price: 20000,
            cost: 12000,
            isBestSeller: false,
            isActive: true,
            sortOrder: 2,
          },
        ],
      },
      {
        id: 2,
        name: 'Hakau Udang',
        categoryId: 1,
        categoryName: 'Kukus',
        photoUrl: null,
        baseUnit: 'pcs',
        stockUnitName: 'kotak',
        unitsPerStockUnit: 12,
        stockBase: 12, // 12 / 4 = Sisa 3 porsi!
        minStockBase: 12,
        isActive: true,
        variants: [
          {
            id: 201,
            productId: 2,
            name: 'Hakau Udang',
            variantLabel: 'Isi 4',
            qtyPerPortion: 4,
            price: 22000,
            cost: 14000,
            isBestSeller: false,
            isActive: true,
            sortOrder: 1,
          },
        ],
      },
      {
        id: 3,
        name: 'Lumpia Goreng',
        categoryId: 2,
        categoryName: 'Goreng',
        photoUrl: null,
        baseUnit: 'pcs',
        stockUnitName: 'pack',
        unitsPerStockUnit: 15,
        stockBase: 0, // Habis!
        minStockBase: 9,
        isActive: true,
        variants: [
          {
            id: 301,
            productId: 3,
            name: 'Lumpia Goreng',
            variantLabel: 'Isi 3',
            qtyPerPortion: 3,
            price: 12000,
            cost: 7000,
            isBestSeller: false,
            isActive: true,
            sortOrder: 1,
          },
        ],
      },
      {
        id: 4,
        name: 'Lumpia Kukus',
        categoryId: 1,
        categoryName: 'Kukus',
        photoUrl: null,
        baseUnit: 'pcs',
        stockUnitName: 'pack',
        unitsPerStockUnit: 20,
        stockBase: 24,
        minStockBase: 8,
        isActive: true,
        variants: [
          {
            id: 401,
            productId: 4,
            name: 'Lumpia Kukus',
            variantLabel: 'Isi 3',
            qtyPerPortion: 3,
            price: 11000,
            cost: 6500,
            isBestSeller: false,
            isActive: true,
            sortOrder: 1,
          },
        ],
      },
      {
        id: 5,
        name: 'Dimsum Mentai',
        categoryId: 1,
        categoryName: 'Kukus',
        photoUrl: null,
        baseUnit: 'pcs',
        stockUnitName: 'kotak',
        unitsPerStockUnit: 20,
        stockBase: 30,
        minStockBase: 10,
        isActive: true,
        variants: [
          {
            id: 501,
            productId: 5,
            name: 'Dimsum Mentai',
            variantLabel: 'Isi 6',
            qtyPerPortion: 6,
            price: 25000,
            cost: 15000,
            isBestSeller: false,
            isActive: true,
            sortOrder: 1,
          },
        ],
      },
      {
        id: 6,
        name: 'Es Teh Manis',
        categoryId: 3,
        categoryName: 'Lainnya',
        photoUrl: null,
        baseUnit: 'gelas',
        stockUnitName: 'pack',
        unitsPerStockUnit: 10,
        stockBase: 25,
        minStockBase: 5,
        isActive: true,
        variants: [
          {
            id: 601,
            productId: 6,
            name: 'Es Teh Manis',
            variantLabel: '1 Gelas',
            qtyPerPortion: 1,
            price: 5000,
            cost: 2000,
            isBestSeller: false,
            isActive: true,
            sortOrder: 1,
          },
        ],
      },
    ],
    storeHours: {
      [todayStr]: {
        date: todayStr,
        openTime: '08:00',
        closeTime: '22:00',
        orderOpenTime: '08:00',
        orderCloseTime: '21:30',
        isClosed: false,
      },
      [tomorrowStr]: {
        date: tomorrowStr,
        openTime: '12:00',
        closeTime: '21:00',
        orderOpenTime: '12:00',
        orderCloseTime: '20:00',
        isClosed: false,
      },
    },
    shopInfo: {
      shopName: 'Istana Frozen Food & AA Dimsum',
      shopAddress: 'Jl. Contoh No. 12, Kel. Contoh, Padang, Sumatera Barat',
      shopWaNumber: '6281234567890',
      mapsUrl: 'https://maps.app.goo.gl/contoh',
    },
    orders: [
      {
        id: 1,
        code: '#PM-0001',
        publicToken: 'demo-menunggu-0001',
        source: ORDER_SOURCE.ONLINE,
        status: ORDER_STATUS.MENUNGGU,
        customerName: 'Tiara',
        customerPhone: '6281234567890',
        pickupAt: `${todayStr}T14:00:00+07:00`,
        note: 'saus dipisah',
        total: 56000,
        createdAt: new Date().toISOString(),
        items: [
          {
            menuItemId: 101,
            productId: 1,
            nameSnapshot: 'Dimsum Ayam Mini Isi 5',
            qty: 2,
            qtyBase: 10,
            priceSnapshot: 15000,
            subtotal: 30000,
          },
          {
            menuItemId: 201,
            productId: 2,
            nameSnapshot: 'Hakau Udang Isi 4',
            qty: 1,
            qtyBase: 4,
            priceSnapshot: 26000,
            subtotal: 26000,
          },
        ],
      },
      {
        id: 2,
        code: '#PM-0002',
        publicToken: 'demo-menunggu-0002',
        source: ORDER_SOURCE.ONLINE,
        status: ORDER_STATUS.MENUNGGU,
        customerName: 'Budi',
        customerPhone: '6285678901234',
        pickupAt: `${todayStr}T15:00:00+07:00`,
        note: '',
        total: 48000,
        createdAt: new Date().toISOString(),
        items: [
          {
            menuItemId: 401,
            productId: 4,
            nameSnapshot: 'Lumpia Kukus Isi 3',
            qty: 3,
            qtyBase: 9,
            priceSnapshot: 16000,
            subtotal: 48000,
          },
        ],
      },
      {
        id: 3,
        code: '#PM-0003',
        publicToken: 'demo-dikonfirmasi-0002',
        source: ORDER_SOURCE.ONLINE,
        status: ORDER_STATUS.DIPROSES,
        customerName: 'Sari',
        customerPhone: '6282345678901',
        pickupAt: `${todayStr}T13:30:00+07:00`,
        note: 'tanpa cabai',
        total: 90000,
        createdAt: new Date().toISOString(),
        items: [
          {
            menuItemId: 501,
            productId: 5,
            nameSnapshot: 'Dimsum Mentai Isi 6',
            qty: 5,
            qtyBase: 30,
            priceSnapshot: 18000,
            subtotal: 90000,
          },
        ],
      },
      {
        id: 4,
        code: '#PM-0004',
        publicToken: 'demo-selesai-0004',
        source: ORDER_SOURCE.ONLINE,
        status: ORDER_STATUS.SELESAI,
        customerName: 'Dewi',
        customerPhone: '6281355577799',
        pickupAt: `${todayStr}T13:30:00+07:00`,
        note: '',
        total: 44000,
        paymentMethod: 'CASH',
        paidAmount: 50000,
        changeAmount: 6000,
        paidAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        items: [
          {
            menuItemId: 201,
            productId: 2,
            nameSnapshot: 'Hakau Udang Isi 4',
            qty: 2,
            qtyBase: 8,
            priceSnapshot: 22000,
            costSnapshot: 14000,
            subtotal: 44000,
          },
        ],
      },
      // Data historis 6 hari sebelumnya untuk grafik Dashboard & Laporan
      ...[
        { id: 5, daysAgo: 1, method: 'CASH', name: 'Dimsum Ayam Mini Isi 5', pid: 1, mid: 101, qty: 6, price: 15000, cost: 9000 },
        { id: 6, daysAgo: 1, method: 'TRANSFER_QRIS', name: 'Dimsum Mentai Isi 6', pid: 5, mid: 501, qty: 3, price: 25000, cost: 15000 },
        { id: 7, daysAgo: 2, method: 'CASH', name: 'Hakau Udang Isi 4', pid: 2, mid: 201, qty: 4, price: 22000, cost: 14000 },
        { id: 8, daysAgo: 3, method: 'TRANSFER_QRIS', name: 'Dimsum Ayam Mini Isi 7', pid: 1, mid: 102, qty: 5, price: 20000, cost: 12000 },
        { id: 9, daysAgo: 4, method: 'CASH', name: 'Lumpia Kukus Isi 3', pid: 4, mid: 401, qty: 5, price: 11000, cost: 6500 },
        { id: 10, daysAgo: 5, method: 'TRANSFER_QRIS', name: 'Dimsum Ayam Mini Isi 5', pid: 1, mid: 101, qty: 8, price: 15000, cost: 9000 },
        { id: 11, daysAgo: 6, method: 'CASH', name: 'Es Teh Manis 1 Gelas', pid: 6, mid: 601, qty: 10, price: 5000, cost: 2000 },
      ].map((h) => ({
        id: h.id,
        code: `#KS-00${h.id}`,
        publicToken: null,
        source: ORDER_SOURCE.KASIR,
        status: ORDER_STATUS.SELESAI,
        customerName: 'Pelanggan Kasir',
        customerPhone: null,
        pickupAt: null,
        note: '',
        total: h.qty * h.price,
        paymentMethod: h.method,
        paidAmount: h.qty * h.price,
        changeAmount: 0,
        paidAt: dayMinus(h.daysAgo),
        createdAt: dayMinus(h.daysAgo),
        items: [
          {
            menuItemId: h.mid,
            productId: h.pid,
            nameSnapshot: h.name,
            qty: h.qty,
            qtyBase: h.qty * 5,
            priceSnapshot: h.price,
            costSnapshot: h.cost,
            subtotal: h.qty * h.price,
          },
        ],
      })),
    ],
    orderSeq: 11,
  };
}

export function getMockDb() {
  if (!memoryDb) {
    memoryDb = createInitialDb();
  }
  return memoryDb;
}

export function saveMockDb(db) {
  memoryDb = db;
}

export function resetMockDb() {
  memoryDb = createInitialDb();
  return memoryDb;
}

export function createNewPublicToken() {
  return generateRandomToken(21);
}

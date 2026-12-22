import { STOCK_MOVEMENT_TYPE, STOCK_STATUS } from '../../lib/constants.js';
import { getMockDb, saveMockDb } from '../../lib/mockDb.js';

export function getStockStatus(stockBase, minStockBase) {
  if (stockBase <= 0) return STOCK_STATUS.HABIS;
  if (stockBase <= minStockBase) return STOCK_STATUS.MENIPIS;
  return STOCK_STATUS.AMAN;
}

export function formatStockDisplay(product) {
  const { stockBase, baseUnit, stockUnitName, unitsPerStockUnit } = product;

  if (baseUnit === 'gram' && unitsPerStockUnit >= 1000) {
    const kgVal = (stockBase / 1000).toLocaleString('id-ID', {
      maximumFractionDigits: 2,
    });
    return {
      mainText: `${kgVal} kg`,
      equivalentText: `(${stockBase.toLocaleString('id-ID')} gram)`,
      minText: `Min ${(product.minStockBase / 1000).toLocaleString('id-ID')} kg`,
    };
  }

  const mainText = `${stockBase.toLocaleString('id-ID')} ${baseUnit}`;
  let equivalentText = '';
  if (stockUnitName && unitsPerStockUnit > 1 && stockBase > 0) {
    const whole = Math.floor(stockBase / unitsPerStockUnit);
    const rem = stockBase % unitsPerStockUnit;
    equivalentText = `(${whole} ${stockUnitName}${rem > 0 ? ` + ${rem} ${baseUnit}` : ''})`;
  }

  return {
    mainText,
    equivalentText,
    minText: `Min ${product.minStockBase} ${baseUnit}`,
  };
}

export function getStaffProducts() {
  const db = getMockDb();
  const categories = [...(db.categories || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const products = (db.products || []).filter((p) => p.isActive);
  return { categories, products };
}

export function addProductStockIn(productId, { unitMode, quantity, note }, user) {
  const qty = Number(quantity) || 0;
  if (qty <= 0) throw new Error('Jumlah stok masuk harus lebih dari 0');

  const db = getMockDb();
  const product = db.products.find((p) => p.id === productId);
  if (!product) throw new Error('Produk tidak ditemukan');

  const addedBase =
    unitMode === 'STOCK_UNIT' ? qty * product.unitsPerStockUnit : qty;

  product.stockBase += addedBase;

  const movements = db.stockMovements || [];
  movements.unshift({
    id: Date.now() + Math.random(),
    productId: product.id,
    type: STOCK_MOVEMENT_TYPE.IN,
    qtyBase: addedBase,
    stockAfter: product.stockBase,
    note: note?.trim() || 'Stok masuk',
    createdBy: user?.name || 'Staff',
    createdAt: new Date().toISOString(),
  });

  db.stockMovements = movements;
  saveMockDb(db);
  return { product, addedBase };
}

export function updateProductPhoto(productId, photoDataUrl) {
  const db = getMockDb();
  const product = db.products.find((p) => p.id === productId);
  if (!product) throw new Error('Produk tidak ditemukan');

  product.photoUrl = photoDataUrl;
  saveMockDb(db);
  return product;
}

export function createAdminProduct(payload) {
  const db = getMockDb();
  const nextProdId =
    Math.max(0, ...(db.products || []).map((p) => p.id)) + 1;
  const cat = (db.categories || []).find((c) => c.id === Number(payload.categoryId));

  const unitsPerStock = Math.max(1, Number(payload.unitsPerStockUnit) || 1);
  const initialStockBase =
    payload.initialStockUnit === 'STOCK_UNIT'
      ? (Number(payload.initialStock) || 0) * unitsPerStock
      : Number(payload.initialStock) || 0;
  const minStockBase =
    payload.minStockUnit === 'STOCK_UNIT'
      ? (Number(payload.minStock) || 0) * unitsPerStock
      : Number(payload.minStock) || 0;

  let nextVarId = Date.now();
  const newProduct = {
    id: nextProdId,
    name: payload.name.trim(),
    categoryId: Number(payload.categoryId),
    categoryName: cat ? cat.name : 'Lainnya',
    photoUrl: payload.photoUrl || null,
    baseUnit: payload.baseUnit,
    stockUnitName: payload.stockUnitName,
    unitsPerStockUnit: unitsPerStock,
    stockBase: initialStockBase,
    minStockBase,
    description: payload.description?.trim() || '',
    isActive: Boolean(payload.isActive),
    variants: (payload.variants || []).map((v, idx) => ({
      id: nextVarId + idx,
      productId: nextProdId,
      name: payload.name.trim(),
      variantLabel: v.variantLabel.trim(),
      qtyPerPortion: Math.max(1, Number(v.qtyPerPortion) || 1),
      price: Math.max(0, Number(v.price) || 0),
      cost: v.cost !== '' && v.cost !== null ? Math.max(0, Number(v.cost)) : null,
      isBestSeller: false,
      isActive: true,
      sortOrder: idx + 1,
    })),
  };

  db.products = [...(db.products || []), newProduct];
  saveMockDb(db);
  return newProduct;
}

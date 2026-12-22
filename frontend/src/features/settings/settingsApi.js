import { getWibParts } from '../../lib/format.js';
import { getMockDb, saveMockDb } from '../../lib/mockDb.js';
import { normalizeWaPhone } from '../../lib/validators.js';

function normalizeTimeInput(t) {
  return String(t || '').trim().replace('.', ':');
}

function toMinutes(t) {
  const [h, m] = normalizeTimeInput(t).split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getSettingsData() {
  const db = getMockDb();
  const todayStr = getWibParts(new Date()).dateStr;
  const todayHours = db.storeHours?.[todayStr] || {
    date: todayStr,
    openTime: '12:00',
    closeTime: '19:00',
    orderOpenTime: '12:00',
    orderCloseTime: '18:00',
    isClosed: false,
  };

  return {
    users: db.users || [],
    todayHours,
    shopInfo: db.shopInfo,
    qrisSettings: db.qrisSettings,
  };
}

export function createUser({ name, username, role, password, isActive }) {
  const db = getMockDb();
  const cleanUser = username.trim().toLowerCase();
  if (!name.trim()) throw new Error('Nama lengkap wajib diisi');
  if (!cleanUser) throw new Error('Username wajib diisi');
  if ((password || '').length < 8) {
    throw new Error('Password minimal 8 karakter');
  }
  if ((db.users || []).some((u) => u.username.toLowerCase() === cleanUser)) {
    throw new Error('Username sudah digunakan');
  }

  const nextId = Math.max(0, ...(db.users || []).map((u) => u.id)) + 1;
  const newUser = {
    id: nextId,
    name: name.trim(),
    username: cleanUser,
    role,
    isActive: Boolean(isActive),
  };

  db.users = [...(db.users || []), newUser];
  saveMockDb(db);
  return newUser;
}

export function toggleUserActive(userId) {
  const db = getMockDb();
  const u = (db.users || []).find((usr) => usr.id === userId);
  if (!u) throw new Error('User tidak ditemukan');
  u.isActive = !u.isActive;
  saveMockDb(db);
  return u;
}

export function saveOperationalHours({ openTime, closeTime, isClosed }) {
  const db = getMockDb();
  const todayStr = getWibParts(new Date()).dateStr;
  const current = db.storeHours?.[todayStr] || {
    date: todayStr,
    orderOpenTime: openTime,
    orderCloseTime: closeTime,
  };

  const openN = normalizeTimeInput(openTime);
  const closeN = normalizeTimeInput(closeTime);
  if (!isClosed && toMinutes(openN) >= toMinutes(closeN)) {
    throw new Error('Jam buka harus lebih awal dari jam tutup');
  }

  db.storeHours[todayStr] = {
    ...current,
    date: todayStr,
    openTime: openN,
    closeTime: closeN,
    isClosed: Boolean(isClosed),
  };
  saveMockDb(db);
  return db.storeHours[todayStr];
}

export function saveOrderHours({ orderOpenTime, orderCloseTime }) {
  const db = getMockDb();
  const todayStr = getWibParts(new Date()).dateStr;
  const current = db.storeHours?.[todayStr];
  if (!current) {
    throw new Error('Simpan Jam Operasional Toko terlebih dahulu');
  }

  const oOpen = normalizeTimeInput(orderOpenTime);
  const oClose = normalizeTimeInput(orderCloseTime);
  if (toMinutes(oOpen) >= toMinutes(oClose)) {
    throw new Error('Jam buka pesanan harus lebih awal dari jam tutup pesanan');
  }
  if (
    toMinutes(oOpen) < toMinutes(current.openTime) ||
    toMinutes(oClose) > toMinutes(current.closeTime)
  ) {
    throw new Error(
      'Jam pesanan online harus berada di dalam jam operasional toko'
    );
  }

  db.storeHours[todayStr] = {
    ...current,
    orderOpenTime: oOpen,
    orderCloseTime: oClose,
  };
  saveMockDb(db);
  return db.storeHours[todayStr];
}

export function saveShopInfo({ shopAddress, shopWaNumber, mapsUrl }) {
  const db = getMockDb();
  db.shopInfo = {
    ...db.shopInfo,
    shopAddress: shopAddress.trim(),
    shopWaNumber: normalizeWaPhone(shopWaNumber),
    mapsUrl: mapsUrl.trim(),
  };
  saveMockDb(db);
  return db.shopInfo;
}

export function saveQrisSettings(updates) {
  const db = getMockDb();
  db.qrisSettings = {
    ...db.qrisSettings,
    ...updates,
  };
  saveMockDb(db);
  return db.qrisSettings;
}

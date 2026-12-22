import { getMockDb } from '../../lib/mockDb.js';

export function getOrderByToken(token) {
  const db = getMockDb();
  return (db.orders || []).find((o) => o.publicToken === token) || null;
}

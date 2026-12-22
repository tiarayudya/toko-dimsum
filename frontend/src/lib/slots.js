import { PICKUP_LEAD_MINUTES, PICKUP_SLOT_INTERVAL_MINUTES } from './constants.js';
import { getWibParts } from './format.js';

function toMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = String(timeStr).replace('.', ':').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function fromMinutes(totalMinutes) {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const m = String(totalMinutes % 60).padStart(2, '0');
  return {
    value: `${h}:${m}`,
    label: `${h}.${m}`,
  };
}

/**
 * Membuat daftar slot jam ambil setiap 30 menit dari openTime sampai closeTime.
 * Slot untuk hari ini yang < (now + PICKUP_LEAD_MINUTES) ditandai disabled.
 */
export function generatePickupSlots({ openTime, closeTime, dateStr, now = new Date() }) {
  if (!openTime || !closeTime || !dateStr) return [];

  const startMin = toMinutes(openTime);
  const endMin = toMinutes(closeTime);
  const nowParts = getWibParts(now);
  const isToday = dateStr === nowParts.dateStr;
  const minAllowedMin = nowParts.hour * 60 + nowParts.minute + PICKUP_LEAD_MINUTES;

  const slots = [];
  for (let m = startMin; m <= endMin; m += PICKUP_SLOT_INTERVAL_MINUTES) {
    const { value, label } = fromMinutes(m);
    const disabled = isToday ? m < minAllowedMin : false;
    slots.push({
      value,
      label,
      iso: `${dateStr}T${value}:00+07:00`,
      disabled,
    });
  }
  return slots;
}

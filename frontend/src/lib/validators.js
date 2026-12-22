import { z } from 'zod';
import { MAX_NOTE_LENGTH } from './constants.js';

/**
 * Normalisasi nomor WhatsApp ke format 62xxxxxxxxxx
 */
export function normalizeWaPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('08')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('628')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export const waPhoneSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, '');
      return /^(08|628)\d{8,13}$/.test(digits);
    },
    { message: 'Nomor WhatsApp harus diawali 08 atau 628 (10–15 digit)' }
  );

export const customerInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 karakter')
    .max(50, 'Nama maksimal 50 karakter'),
  phone: waPhoneSchema,
});

export const checkoutSchema = z.object({
  pickupAt: z.string().min(1, 'Pilih jam ambil terlebih dahulu'),
  note: z
    .string()
    .max(MAX_NOTE_LENGTH, `Catatan maksimal ${MAX_NOTE_LENGTH} karakter`)
    .optional()
    .default(''),
});

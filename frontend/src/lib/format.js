const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * Format angka integer menjadi Rupiah tanpa desimal, contoh: Rp18.000
 */
export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return `Rp${Math.round(num).toLocaleString('id-ID')}`;
}

/**
 * Konversi string jam "12:00" atau "12.00" menjadi "12.00"
 */
export function formatJam(timeStr) {
  if (!timeStr) return '-';
  return String(timeStr).replace(':', '.').slice(0, 5);
}

/**
 * Mendapatkan komponen tanggal di zona Asia/Jakarta (WIB)
 */
export function getWibParts(dateInput = new Date()) {
  const date = typeof dateInput === 'string' || typeof dateInput === 'number'
    ? new Date(dateInput)
    : dateInput;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((p) => [p.type, p.value])
  );
  const wibDate = new Date(
    `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}+07:00`
  );
  return {
    dateStr: `${parts.year}-${parts.month}-${parts.day}`,
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour === '24' ? '00' : parts.hour),
    minute: Number(parts.minute),
    dayOfWeek: wibDate.getDay(),
  };
}

/**
 * Format tanggal Indonesia, contoh: Kamis, 17 Des 2026
 */
export function formatTanggal(dateInput = new Date()) {
  const { year, month, day, dayOfWeek } = getWibParts(dateInput);
  return `${DAYS_ID[dayOfWeek]}, ${day} ${MONTHS_ID[month - 1]} ${year}`;
}

/**
 * Format tanggal dan jam WIB, contoh: Kamis, 17 Des 2026 · 13.25 WIB
 */
export function formatTanggalJamWib(dateInput = new Date()) {
  const { hour, minute } = getWibParts(dateInput);
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${formatTanggal(dateInput)} · ${hh}.${mm} WIB`;
}

/**
 * Format label waktu ambil, contoh: "Hari ini, 14.00" atau "Besok, 14.00"
 */
export function formatPickupLabel(pickupAtIso) {
  if (!pickupAtIso) return '-';
  const todayStr = getWibParts(new Date()).dateStr;
  const target = getWibParts(pickupAtIso);
  const hh = String(target.hour).padStart(2, '0');
  const mm = String(target.minute).padStart(2, '0');
  const prefix = target.dateStr === todayStr ? 'Hari ini' : formatTanggal(pickupAtIso);
  return `${prefix}, ${hh}.${mm}`;
}

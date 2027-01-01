export function dateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function defaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(end.getDate() + 4);
  return { start: dateString(start), end: dateString(end) };
}

export function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  return dateString(date) === value ? date : null;
}

export function shortDate(value: string) {
  const date = parseDate(value);
  return date ? date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' }) : value;
}

export function carDateTime(date: string, time: string) {
  if (!parseDate(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const local = new Date(`${date}T${time}:00`);
  if (!Number.isFinite(local.getTime())) return null;
  return local.toISOString().replace('.000Z', 'Z');
}

export function nights(start: string, end: string) {
  return Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86400000);
}

export function rentalDays(start: string, end: string) {
  return Math.ceil((Date.parse(end) - Date.parse(start)) / 86400000);
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function money(value: number) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(value);
}

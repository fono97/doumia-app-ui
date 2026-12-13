import { MONTHS_SHORT } from './i18n';

export const pad = (n) => String(n).padStart(2, '0');
export const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
export const toDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const nightsBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
const now = new Date();
export const TODAY = key(now.getFullYear(), now.getMonth(), now.getDate());

// Demo: 3 days already booked, starting the day after tomorrow. Your backend can send listing.blockedDates = ['2026-12-01', ...]
export const DEFAULT_BLOCKED = [2, 3, 4].map((i) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); return key(d.getFullYear(), d.getMonth(), d.getDate()); });
export const blockedSet = (l) => new Set((l && l.blockedDates) || DEFAULT_BLOCKED);

export const dateLabel = (k, lang) => { const d = toDate(k); return `${d.getDate()} ${MONTHS_SHORT[lang][d.getMonth()]} ${d.getFullYear()}`; };
export const rangeLabel = (a, b, lang) => {
  const x = toDate(a), y = toDate(b), m = MONTHS_SHORT[lang];
  return `${x.getDate()} ${m[x.getMonth()]} – ${y.getDate()} ${m[y.getMonth()]} ${y.getFullYear()}`;
};

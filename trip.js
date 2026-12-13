import { MONTHS, MONTHS_SHORT } from './i18n';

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
// "23 décembre 2026"
export const longDate = (k, lang) => { const d = toDate(k); const m = MONTHS[lang][d.getMonth()]; return `${d.getDate()} ${lang === 'fr' ? m.toLowerCase() : m} ${d.getFullYear()}`; };
// Deposit = 20 % of the total, at least one night (never more than the total).
export const depositOf = (total, pricePerNight) => {
  const min = Math.round(total * 0.2);
  const deposit = Math.min(total, Math.max(min, pricePerNight));
  return { deposit, balance: total - deposit, oneNight: deposit !== min };
};
export const rangeLabel = (a, b, lang) => {
  const x = toDate(a), y = toDate(b), m = MONTHS_SHORT[lang];
  return `${x.getDate()} ${m[x.getMonth()]} – ${y.getDate()} ${m[y.getMonth()]} ${y.getFullYear()}`;
};

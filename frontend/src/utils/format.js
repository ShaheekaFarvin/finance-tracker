export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const num = (n, digits) =>
  `${n < 0 ? '−' : ''}Rs. ${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

// 50000 -> "Rs. 50,000.00"
export const money = (n) => num(n, 2);
// 50000 -> "Rs. 50,000"
export const moneyWhole = (n) => num(n, 0);
// 17000 -> "17k"
export const compact = (n) => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return String(Math.round(n));
};

const pad = (n) => String(n).padStart(2, '0');
// Date -> 'YYYY-MM-DD' in the user's own time zone
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// 'YYYY-MM-DD' -> local Date
export const toDate = (str) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const shortDate = (str) => {
  const d = toDate(str);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
};
// 'Today' / 'Yesterday' / 'Sat, 8 Nov 2026'
export const dayLabel = (str) => {
  const now = new Date();
  if (str === isoDate(now)) return 'Today';
  if (str === isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Yesterday';
  const d = toDate(str);
  return `${d.toLocaleDateString('en-US', { weekday: 'short' })}, ${shortDate(str)} ${d.getFullYear()}`;
};

export const budgetState = (b) => (b.over_budget ? 'over' : b.percent_used >= 80 ? 'warn' : 'ok');

// Percentage change, or null when there is nothing to compare with
export const change = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null);

// Picks an icon from the category's name
const ICONS = [
  [/food|dining|restaurant|grocer/i, 'food'],
  [/shop|cloth/i, 'cart'],
  [/transport|travel|fuel|car/i, 'car'],
  [/health|medic|pharm/i, 'heart'],
  [/bill|rent|utilit/i, 'receipt'],
  [/salary|job|work|business|freelance/i, 'briefcase'],
  [/entertain|subscri|movie|game/i, 'crown'],
  [/coffee|cafe/i, 'coffee'],
  [/gift/i, 'gift'],
];
export const categoryIcon = (name = '') => ICONS.find(([re]) => re.test(name))?.[1] || 'wallet';

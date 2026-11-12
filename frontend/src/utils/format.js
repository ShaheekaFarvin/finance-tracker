export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// 50000 -> "LKR 50,000.00"
export const money = (n) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(n);
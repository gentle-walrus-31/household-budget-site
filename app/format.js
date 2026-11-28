// format.js — small currency and date formatting helpers, one job each.

// Whole dollars, no cents: "$4,850".
function money(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

// Dollars with cents when they matter, e.g. "$54.50".
function moneyExact(amount) {
  return '$' + Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// A whole-number percent, e.g. 11 from 0.1113.
function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

// "2026-11-05" -> "Nov 5". Short month names keep tables narrow on phones.
function shortDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = iso.split('-');
  const day = parseInt(parts[2], 10);
  const month = months[parseInt(parts[1], 10) - 1];
  return month + ' ' + day;
}

// "2026-11-05" -> "5 Nov 2026", for the fuller bill rows.
function longDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = iso.split('-');
  return parseInt(parts[2], 10) + ' ' + months[parseInt(parts[1], 10) - 1] + ' ' + parts[0];
}

// Escape text that came from a form field before it is placed in HTML.
function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Classic script: the helpers live on window.NestFormat, and together with
// the other files they are also gathered under the single window.Nest
// global by main.js.
window.NestFormat = { money, moneyExact, pct, shortDate, longDate, esc };

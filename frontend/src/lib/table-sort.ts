import { parseCashbackMax } from './card-economics';

// Approximate USD rates used only to order mixed-currency cells; the tables keep each store's currency.
const CURRENCY_USD: Record<string, number> = {
  $: 1,
  '€': 1.16,
  '£': 1.27,
  '₹': 0.012,
  '¥': 0.0067,
};

// Sort value of a table cell: "~$651M" and "~€129" compare in USD-like magnitude; "−0.0001%" is negative.
export function cellNumber(cell: string): number {
  const text = cell.replace(/\u2212/g, '-');
  const money = text.match(/([+-]?)\s*([$€£₹¥])\s*([+-]?)\s*([\d,]*\.?\d+)\s*([KMB])?\b/i);
  const number = text.match(/-?\d+(?:,\d{3})*(?:\.\d+)?/);
  // The first amount in the cell wins, whichever kind it is: "$0 ($10 activation)" ranks by $0,
  // while "1.7% + $0.10" ranks by 1.7, not by the later dollar component.
  if (money && (number === null || (money.index ?? Infinity) <= (number.index ?? Infinity))) {
    const scale = money[5] ? { K: 1e3, M: 1e6, B: 1e9 }[money[5].toUpperCase() as 'K' | 'M' | 'B'] : 1;
    const n = parseFloat(money[4].replace(/,/g, '')) * scale * CURRENCY_USD[money[2]];
    return money[1] === '-' || money[3] === '-' ? -n : n;
  }
  return number ? parseFloat(number[0].replace(/,/g, '')) : NaN;
}

// Leading status icons rank like their text meanings, rather than by Unicode code point.
// Order follows the table legends: Active ✅⚠❌🔒, API ✅🌐⚠❌, card status ✅⚠🔄❌, Audits ✅⚠🐛❓.
const STATUS_RANK: [string, number][] = [
  ['✅', 7], ['🟢', 7],
  ['🌐 Public', 6],
  ['⚠', 5], ['🟡', 5],
  ['🔄', 4],
  ['🐛', 3],
  ['❌', 2], ['🔴', 2], ['❓', 2],
  ['🔒', 1],
];

function statusRank(cell: string): number | null {
  const text = cell.trim().replace(/\uFE0F/g, '');
  const entry = STATUS_RANK.find(([symbol]) => text.startsWith(symbol));
  return entry ? entry[1] : null;
}

// Unknown cells ("TBD", "?", "-", empty) carry no value and sort last in both directions.
const UNKNOWN_CELL = /^(tbd|\?|-|—|–)?$/i;

function isUnknownCell(cell: string): boolean {
  const t = cell.trim().replace(/[†‡§*‖¶]/g, '').trim();
  if (!t) return true;
  if (/^(tbd|unknown|n\/a)(?![a-z])/i.test(t)) return true;
  if (/^\?/.test(t)) return true;
  return UNKNOWN_CELL.test(t);
}

// Value-like cells start with a digit or a currency/sign marker, or carry a unit (40x, 0.045%, up to 100x);
// cells with a country count ("Over 18 countries", "Global (130+ countries)") compare by that count.
// Plain text (wallet names, repo names) stays alphabetical even when it contains digits.
function looksNumeric(cell: string): boolean {
  if (/^\d+[a-z]{2,}/i.test(cell.trim())) return false; // names such as "1inch"
  return /^(?:over|up to|about)\s+[$€£¥¢₹~]?\d/i.test(cell.trim()) || /^[$€£¥¢₹~+\-−.<(%\d]/.test(cell.trim()) || /[$€£¥¢₹]/.test(cell) || /\d+(?:\.\d+)?\s*[xX%×]/.test(cell) || (/\bcountries\b/i.test(cell) && /\d/.test(cell));
}

// A Cash Back cell ranks by its highest rate, not by a dollar cap or the low end of a range.
function sortText(cell: string, header?: string): string {
  if (!header || !/cash ?back/i.test(header)) return cell;
  const max = parseCashbackMax(cell);
  return max === null ? cell : `${max}%`;
}

/** Compare two table cells: values by magnitude, text alphabetically, unknown cells last in both directions. */
export function compareTableCells(rawA: string, rawB: string, direction: 'asc' | 'desc', header?: string): number {
  const a = sortText(rawA, header);
  const b = sortText(rawB, header);
  const aUnknown = isUnknownCell(a);
  const bUnknown = isUnknownCell(b);
  if (aUnknown !== bUnknown) return aUnknown ? 1 : -1;
  if (aUnknown) {
    const comparison = a.localeCompare(b);
    return direction === 'asc' ? comparison : -comparison;
  }
  const aStatus = statusRank(a);
  const bStatus = statusRank(b);
  if (aStatus !== null || bStatus !== null) {
    if (aStatus === null || bStatus === null) return aStatus === null ? 1 : -1;
    if (aStatus !== bStatus) return direction === 'asc' ? aStatus - bStatus : bStatus - aStatus;
  }
  // "2025-10" month cells compare as text; as numbers they would all be their year.
  const bothMonths = /^\d{4}-\d{2}/.test(a) && /^\d{4}-\d{2}/.test(b);
  const aNum = bothMonths ? NaN : cellNumber(a);
  const bNum = bothMonths ? NaN : cellNumber(b);
  const aNumeric = !Number.isNaN(aNum) && looksNumeric(a);
  const bNumeric = !Number.isNaN(bNum) && looksNumeric(b);
  let comparison: number;
  if (aNumeric && bNumeric) comparison = aNum - bNum;
  else if (aNumeric !== bNumeric) return aNumeric ? -1 : 1;
  else comparison = a.localeCompare(b);
  return direction === 'asc' ? comparison : -comparison;
}

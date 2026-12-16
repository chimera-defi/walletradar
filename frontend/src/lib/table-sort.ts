// Numeric key used when sorting markdown-table cells. Money with K/M/B suffixes compares by magnitude.
export function cellNumber(cell: string): number {
  const text = cell.replace(/\u2212/g, '-');
  const money = text.match(/\$\s*([\d.,]+)\s*([KMB])\b/i);
  if (money) return parseFloat(money[1].replace(/,/g, '')) * { K: 1e3, M: 1e6, B: 1e9 }[money[2].toUpperCase() as 'K' | 'M' | 'B'];
  const number = text.match(/-?\d+(?:\.\d+)?/);
  return number ? parseFloat(number[0]) : NaN;
}

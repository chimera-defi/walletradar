// Sort value of a table cell: "~$651M" and "~$5.40B" compare by magnitude; "−0.0001%" is negative.
export function cellNumber(cell: string): number {
  const text = cell.replace(/\u2212/g, '-');
  const money = text.match(/([+-]?)\s*\$\s*([+-]?)\s*([\d,]*\.?\d+)\s*([KMB])?\b/i);
  if (money) {
    const scale = money[4] ? { K: 1e3, M: 1e6, B: 1e9 }[money[4].toUpperCase() as 'K' | 'M' | 'B'] : 1;
    const n = parseFloat(money[3].replace(/,/g, '')) * scale;
    return money[1] === '-' || money[2] === '-' ? -n : n;
  }
  const number = text.match(/-?\d+(?:,\d{3})*(?:\.\d+)?/);
  return number ? parseFloat(number[0].replace(/,/g, '')) : NaN;
}

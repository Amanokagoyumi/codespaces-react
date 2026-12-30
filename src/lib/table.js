const collator = new Intl.Collator('ja', { numeric: true });
const NUMBER = /^[-+]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/;
const toNumber = (v) => (NUMBER.test(v.trim()) ? Number(v.replaceAll(',', '')) : NaN);

/** 数値どうしは大小で、それ以外は日本語の順で比べる。空欄は常に最後。 */
export function sortIndexes(indexes, valueOf, direction) {
  const sign = direction === 'desc' ? -1 : 1;
  const entries = indexes.map((i) => {
    const text = valueOf(i);
    return { i, text, number: toNumber(text) };
  });
  entries.sort((x, y) => {
    if (!x.text || !y.text) return (x.text ? 0 : 1) - (y.text ? 0 : 1);
    const nx = Number.isNaN(x.number);
    const ny = Number.isNaN(y.number);
    if (nx !== ny) return nx ? 1 : -1;
    return sign * (nx ? collator.compare(x.text, y.text) : x.number - y.number);
  });
  return entries.map((e) => e.i);
}

export const nextSort = (sort, column) => {
  if (sort?.column !== column) return { column, direction: 'asc' };
  return sort.direction === 'asc' ? { column, direction: 'desc' } : null;
};

/** 全角を2、半角を1と数えた、文字列の見た目の幅。 */
export function textUnits(text) {
  let units = 0;
  for (const ch of text) units += ch.codePointAt(0) > 0xff ? 2 : 1;
  return units;
}

/** 先頭200行を見て、列幅を em で決める。 */
export function columnWidth(label, rowCount, textAt) {
  let units = textUnits(label) + 3;
  for (let i = 0; i < Math.min(rowCount, 200); i += 1) units = Math.max(units, textUnits(textAt(i)));
  return Math.min(26, Math.max(5, units * 0.56 + 1.8));
}

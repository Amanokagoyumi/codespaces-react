/** CSVの列の型を中身から決め、並べ替えと絞り込みを型に合わせる。表示は元の文字のまま。 */
const NUM = /^[-+]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/;
const DATE = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;
const MAX_CHOICES = 20;

export const TYPE_NAMES = { number: '数値', date: '日付', dateTime: '日時', choice: '選択肢', text: '文字' };

/** 空のセルは判定に使わない。種類が少ない短い文字の列は「選択肢」とし、絞り込みで選べるようにする。 */
export function inferType(values) {
  const filled = values.map((v) => v.trim()).filter(Boolean);
  if (!filled.length) return { type: 'text' };
  // 先頭の 0 に意味がある番号（0123 など）は、数値にしない
  if (filled.every((v) => NUM.test(v) && !/^0\d/.test(v))) return { type: 'number' };
  if (filled.every((v) => DATE.test(v))) return { type: filled.some((v) => v.includes(':')) ? 'dateTime' : 'date' };
  const distinct = new Set();
  for (const v of filled) {
    distinct.add(v);
    if (distinct.size > MAX_CHOICES || v.length > 30) return { type: 'text' };
  }
  if (filled.length < distinct.size * 2) return { type: 'text' };
  return { type: 'choice', options: [...distinct].sort((p, q) => p.localeCompare(q, 'ja')) };
}

export function toValue(text, type) {
  if (type === 'text') return text;
  const v = text.trim();
  if (type === 'choice') return v;
  if (!v) return null;
  if (type === 'number') return Number(v.replaceAll(',', ''));
  const [, year, month, day, hour = 0, minute = 0, second = 0] = DATE.exec(v);
  return new Date(year, month - 1, day, hour, minute, second);
}

const collator = new Intl.Collator('ja', { numeric: true });
const isBlank = (v) => v === null || v === undefined || v === '';

/** 数値と日付は大小で、それ以外は日本語の順で比べる。空欄は、昇順でも降順でも最後。 */
export const comparatorFor = (direction) => (p, q) => {
  if (isBlank(p) || isBlank(q)) return Number(isBlank(p)) - Number(isBlank(q));
  const order = typeof p === 'string' ? collator.compare(p, q) : p - q;
  return direction === 'desc' ? -order : order;
};

/** 全角を2、半角を1と数えた、文字列の見た目の幅。 */
export function textUnits(text) {
  let units = 0;
  for (const ch of text) units += ch.codePointAt(0) > 0xff ? 2 : 1;
  return units;
}

/** 先頭200行を見て、列幅を px で決める。 */
export function columnWidth(label, rowCount, textAt) {
  let units = textUnits(label) + 5; // 見出しには、並べ替えとメニューの印が入る
  for (let i = 0; i < Math.min(rowCount, 200); i += 1) units = Math.max(units, textUnits(textAt(i)));
  return Math.round(Math.min(380, Math.max(76, units * 8 + 24)));
}

/**
 * 表の列の定義。textsAt(row) は、そのセルに出ている文字（差分では旧と新の両方）を返す。
 * 最後の文字を、並べ替えと絞り込みに使う。
 */
export function gridColumn({ field, name, values, textsAt, width, renderCell }) {
  const { type, options } = inferType(values);
  const gridType = { number: 'number', date: 'date', dateTime: 'dateTime', choice: 'singleSelect' }[type] ?? 'string';
  return {
    field,
    headerName: name,
    description: `${name}（${TYPE_NAMES[type]}）`,
    type: gridType,
    ...(options && { valueOptions: options }),
    width,
    headerAlign: 'left',
    align: type === 'number' ? 'right' : 'left',
    valueGetter: (_, row) => toValue(textsAt(row).at(-1) ?? '', type),
    valueFormatter: (_, row) => textsAt(row).at(-1) ?? '',
    getSortComparator: comparatorFor,
    getApplyQuickFilterFn: (needle) => {
      const wanted = String(needle).toLowerCase();
      return wanted ? (_, row) => textsAt(row).some((t) => t.toLowerCase().includes(wanted)) : null;
    },
    ...(renderCell && { renderCell }),
  };
}

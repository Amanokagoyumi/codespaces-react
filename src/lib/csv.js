import Papa from 'papaparse';

export const ENCODINGS = [
  { value: 'auto', label: '自動判定' },
  { value: 'utf-8', label: 'UTF-8' },
  { value: 'shift_jis', label: 'Shift_JIS' },
  { value: 'euc-jp', label: 'EUC-JP' },
  { value: 'utf-16le', label: 'UTF-16 LE' },
  { value: 'utf-16be', label: 'UTF-16 BE' },
];

const startsWith = (bytes, ...head) => head.every((b, i) => bytes[i] === b);

/** BOM があればそれに従い、なければ UTF-8 として読めるかを試して、だめなら Shift_JIS とみなす。 */
export function detectEncoding(bytes) {
  if (startsWith(bytes, 0xef, 0xbb, 0xbf)) return 'utf-8';
  if (startsWith(bytes, 0xff, 0xfe)) return 'utf-16le';
  if (startsWith(bytes, 0xfe, 0xff)) return 'utf-16be';
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return 'utf-8';
  } catch {
    return 'shift_jis';
  }
}

export function decodeBytes(bytes, encoding = 'auto') {
  const used = encoding === 'auto' ? detectEncoding(bytes) : encoding;
  return { text: new TextDecoder(used).decode(bytes), encoding: used };
}

const DELIMITER_NAMES = { ',': 'カンマ', '\t': 'タブ', ';': 'セミコロン', '|': '縦棒' };
export const delimiterName = (d) => DELIMITER_NAMES[d] ?? d;

/** 空の見出しには列番号を、重複した見出しには連番をつけて、列名を一意にする。 */
export function uniqueHeaders(raw) {
  const taken = new Set();
  return raw.map((cell, i) => {
    const base = cell.trim() || `列${i + 1}`;
    let name = base;
    for (let n = 2; taken.has(name); n += 1) name = `${base} (${n})`;
    taken.add(name);
    return name;
  });
}

const QUOTE_ERRORS = new Set(['MissingQuotes', 'InvalidQuotes']);

export function parseCsv(text, { hasHeader = true } = {}) {
  const { data, errors, meta } = Papa.parse(text.replace(/^\uFEFF/, ''), { skipEmptyLines: true });
  const width = data.reduce((max, row) => Math.max(max, row.length), 0);
  const pad = (row) => (row.length === width ? row : [...row, ...Array(width - row.length).fill('')]);
  const uneven = data.filter((row) => row.length !== width).length;

  const headerRow = hasHeader ? data[0] : null;
  const headers = width ? uniqueHeaders(pad(headerRow ?? [])) : [];
  const rows = (hasHeader ? data.slice(1) : data).map(pad);

  const warnings = [];
  if (uneven) warnings.push(`列の数がそろっていない行が${uneven}行あります。足りない列は空欄として扱います。`);
  const quote = errors.find((e) => QUOTE_ERRORS.has(e.code));
  if (quote) warnings.push(`引用符（"）の対応が崩れています（${(quote.row ?? 0) + 1}件目の行あたり）。`);

  return { headers, rows, delimiter: meta.delimiter, warnings };
}

/** Excel で文字化けしないよう、BOM つき UTF-8・CRLF で書き出す。 */
export const toCsv = (table) => `\uFEFF${Papa.unparse(table, { newline: '\r\n' })}`;
export const toTsv = (table) => Papa.unparse(table, { delimiter: '\t', newline: '\r\n' });

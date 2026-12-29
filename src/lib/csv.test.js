import { describe, expect, test } from 'vitest';
import { decodeBytes, detectEncoding, parseCsv, toCsv, toTsv, uniqueHeaders } from './csv';

const bytes = (...b) => new Uint8Array(b);
const utf8 = (s) => new Uint8Array(new TextEncoder().encode(s));
const SJIS_NIHON = bytes(0x93, 0xfa, 0x96, 0x7b); // 日本

describe('文字コード', () => {
  test('UTF-8 と Shift_JIS を見分ける', () => {
    expect(decodeBytes(utf8('日本'))).toEqual({ text: '日本', encoding: 'utf-8' });
    expect(decodeBytes(SJIS_NIHON)).toEqual({ text: '日本', encoding: 'shift_jis' });
  });
  test('BOM があれば BOM に従う', () => {
    expect(decodeBytes(bytes(0xff, 0xfe, 0x42, 0x30))).toEqual({ text: 'あ', encoding: 'utf-16le' });
    expect(detectEncoding(bytes(0xef, 0xbb, 0xbf, 0x61))).toBe('utf-8');
  });
  test('手動の指定を優先する', () => {
    expect(decodeBytes(SJIS_NIHON, 'utf-8').text).not.toBe('日本');
  });
});

describe('読み取り', () => {
  test('引用符の中のカンマ・改行・引用符を値として読む', () => {
    const { headers, rows } = parseCsv('a,b\r\n"x,1","2\n3"\r\n"say ""hi""",z\r\n');
    expect(headers).toEqual(['a', 'b']);
    expect(rows).toEqual([['x,1', '2\n3'], ['say "hi"', 'z']]);
  });
  test('タブ区切りを自動で見分ける', () => {
    const t = parseCsv('a\tb\n1\t2');
    expect(t.delimiter).toBe('\t');
    expect(t.rows).toEqual([['1', '2']]);
  });
  test('列の数がちがう行は空欄で補い、知らせる', () => {
    const t = parseCsv('a,b\n1\n1,2,3');
    expect(t.headers).toEqual(['a', 'b', '列3']);
    expect(t.rows).toEqual([['1', '', ''], ['1', '2', '3']]);
    expect(t.warnings).toHaveLength(1);
  });
  test('見出しなし', () => {
    const t = parseCsv('1,2\n3,4', { hasHeader: false });
    expect(t.headers).toEqual(['列1', '列2']);
    expect(t.rows).toHaveLength(2);
  });
  test('空のファイル', () => {
    expect(parseCsv('')).toMatchObject({ headers: [], rows: [] });
  });
  test('1列だけのCSVでは警告を出さない', () => {
    expect(parseCsv('a\n1\n2').warnings).toEqual([]);
  });
  test('引用符の閉じ忘れを知らせる', () => {
    expect(parseCsv('a,b\n"1,2\n3,4').warnings.join()).toContain('引用符');
  });
  test('重複した見出しと空の見出しを一意にする', () => {
    expect(uniqueHeaders(['a', 'a', '', 'a (2)'])).toEqual(['a', 'a (2)', '列3', 'a (2) (2)']);
  });
});

test('書き出したCSVは、読み直すと元に戻る', () => {
  const table = [['名前', 'メモ'], ['a,b', '"x"\n2行目']];
  const back = parseCsv(toCsv(table));
  expect([back.headers, ...back.rows]).toEqual(table);
  expect(toCsv(table).charCodeAt(0)).toBe(0xfeff);
  expect(toTsv([['a', 'b']])).toBe('a\tb');
});

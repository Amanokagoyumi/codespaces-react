import { describe, expect, test } from 'vitest';
import { comparatorFor, gridColumn, inferType, toValue } from './columns';

describe('列の型', () => {
  test.each([
    [['1,200', '56.00', ''], 'number'],
    [['001', '010'], 'text'], // 先頭の 0 を落とさない
    [['2026/03/06', '2026-1-2'], 'date'],
    [['2026/03/06 11:49', '2026/03/07'], 'dateTime'],
    [['済', '済', '未', '未'], 'choice'],
    [['1', 'あ'], 'text'],
    [['', ''], 'text'],
  ])('%j は %s', (values, type) => expect(inferType(values).type).toBe(type));

  test('型に合わせた値にする', () => {
    expect(toValue('1,200', 'number')).toBe(1200);
    expect(toValue(' ', 'number')).toBeNull();
    expect(toValue('2026/03/06 11:49', 'dateTime')).toEqual(new Date(2026, 2, 6, 11, 49));
  });
});

test('空欄は、昇順でも降順でも最後に並ぶ', () => {
  const sorted = (dir, list) => [...list].sort(comparatorFor(dir));
  expect(sorted('asc', [10, null, 9])).toEqual([9, 10, null]);
  expect(sorted('desc', [10, null, 9])).toEqual([10, 9, null]);
  expect(sorted('asc', ['P-10', '', 'P-9'])).toEqual(['P-9', 'P-10', '']);
});

test('検索は、セルに出ている文字のどれかに部分一致すれば当たる', () => {
  const column = gridColumn({ field: 'c0', name: '単価', values: ['480', '520'], textsAt: (row) => row, width: 100 });
  const match = (needle) => column.getApplyQuickFilterFn(needle)(null, ['480', '520']);
  expect([match('52'), match('48'), match('99')]).toEqual([true, true, false]);
});

import { describe, expect, test } from 'vitest';
import { parseCsv } from './csv';
import { diffTables, diffToTable, suggestKeys } from './diff';
import { SAMPLE_A, SAMPLE_B } from './sample';

const t = (text) => parseCsv(text);
const shape = (d) => d.rows.map((r) => `${r.status}:${r.a}:${r.b}`);

describe('キーで比べる', () => {
  test('追加・削除・変更・一致を分け、並び順のちがいは無視する', () => {
    const a = t('id,v\n1,x\n2,y\n3,z');
    const b = t('id,v\n3,z\n1,X\n4,w');
    const d = diffTables(a, b, { keys: ['id'] });
    expect(d.mode).toBe('key');
    expect(d.counts).toEqual({ added: 1, removed: 1, changed: 1, same: 1 });
    // 消えた行は、元の1つ前の行（id=1）のすぐ後ろに出る
    expect(shape(d)).toEqual(['same:2:0', 'changed:0:1', 'removed:1:-1', 'added:-1:2']);
  });
  test('列の並びが変わっても、見出しの名前で対応づける', () => {
    const d = diffTables(t('id,p,q\n1,2,3'), t('q,id,p\n3,1,2'), { keys: ['id'] });
    expect(d.counts.same).toBe(1);
  });
  test('列の増減は、行の変更には数えない', () => {
    const d = diffTables(t('id,old,v\n1,o,x'), t('id,v,new\n1,x,n'), { keys: ['id'] });
    expect(d.columns.map((c) => `${c.name}:${c.state}`)).toEqual(['id:both', 'old:removed', 'v:both', 'new:added']);
    expect(d.counts.same).toBe(1);
  });
  test('重複したキーは出てくる順に対応させ、種類の数を知らせる', () => {
    const d = diffTables(t('id,v\n1,a\n1,b'), t('id,v\n1,a\n1,c\n1,d'), { keys: ['id'] });
    expect(d.duplicateKeys).toBe(1);
    expect(d.counts).toEqual({ added: 1, removed: 0, changed: 1, same: 1 });
  });
  test('複数の列をキーにしても、つなぎ目を取りちがえない', () => {
    const d = diffTables(t('p,q\n1,23'), t('p,q\n12,3'), { keys: ['p', 'q'] });
    expect(d.counts).toMatchObject({ added: 1, removed: 1 });
  });
});

describe('行の並びで比べる', () => {
  test('途中に行が入っても、後ろの行はずれない', () => {
    const d = diffTables(t('v,w\na,1\nb,2\nc,3'), t('v,w\na,1\nz,9\nb,2\nc,3'));
    expect(d.mode).toBe('order');
    expect(shape(d)).toEqual(['same:0:0', 'added:-1:1', 'same:1:2', 'same:2:3']);
  });
  test('半分以上のセルが同じなら変更、そうでなければ削除と追加', () => {
    expect(diffTables(t('v,w\na,1'), t('v,w\na,2')).counts.changed).toBe(1);
    expect(diffTables(t('v,w\na,1'), t('v,w\nb,2')).counts).toMatchObject({ added: 1, removed: 1 });
  });
  test('ちがいが多すぎるときは、行番号どうしの比較に切り替えて知らせる', () => {
    const d = diffTables(t('v\na\nb\nc'), t('v\nx\ny'), { limits: { maxEditLength: 1 } });
    expect(d.approximate).toBe(true);
    expect(shape(d)).toEqual(['changed:0:0', 'changed:1:1', 'removed:2:-1']);
  });
});

test('細かいちがいを無視する設定', () => {
  const run = (o) => diffTables(t('id,v\n1,ＡＢ '), t('id,v\n1,ab'), { keys: ['id'], ...o }).counts.same;
  expect(run({})).toBe(0);
  expect(run({ trim: true, ignoreCase: true })).toBe(0);
  expect(run({ trim: true, ignoreCase: true, ignoreWidth: true })).toBe(1);
});

test('キーの候補は、両方で空欄も重複もない最初の共通列', () => {
  expect(suggestKeys(t('g,id\nx,1\nx,2'), t('g,id\nx,1'))).toEqual(['id']);
  expect(suggestKeys(t('g\nx\nx'), t('g\nx'))).toEqual([]);
});

test('空のファイルどうしや、片方だけ空でも動く', () => {
  expect(diffTables(t(''), t('')).rows).toEqual([]);
  expect(diffTables(t(''), t('a\n1')).counts.added).toBe(1);
});

test('見本の差分と、書き出す表', () => {
  const [a, b] = [t(SAMPLE_A), t(SAMPLE_B)];
  const d = diffTables(a, b, { keys: suggestKeys(a, b), trim: true });
  expect(d.counts).toEqual({ added: 2, removed: 2, changed: 5, same: 5 });
  const table = diffToTable(d, d.rows, a, b);
  expect(table[0]).toEqual(['状態', '商品コード', '商品名', '分類', '単価', '在庫', '更新日', '棚', '変更内容']);
  expect(table[1].at(-1)).toBe('単価: 480 → 520 / 在庫: 120 → 96 / 更新日: 2026-10-01 → 2026-12-01');
});

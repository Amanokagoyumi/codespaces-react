import { describe, expect, test } from 'vitest';
import {
  COLS, DEFAULT_LAYOUT, PART_TYPES, PRESETS, addPart, nudge, regenerateOthers, removePart, stretch, updatePart, withLimits,
} from './parts';
import { sanitizeLayout, sanitizeLook } from './prefs';

const overlaps = (p, q) => p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;

function expectSound(layout) {
  const ids = layout.parts.map((p) => p.id).sort();
  const limited = withLimits(layout);
  expect(Object.keys(limited).sort()).toEqual(Object.keys(COLS).sort());
  for (const [bp, items] of Object.entries(limited)) {
    expect(items.map((i) => i.i).sort()).toEqual(ids);
    items.forEach((p, n) => {
      expect(p.x + p.w).toBeLessThanOrEqual(COLS[bp]);
      expect(p.w).toBeGreaterThanOrEqual(p.minW);
      expect(p.h).toBeGreaterThanOrEqual(p.minH);
      for (const q of items.slice(n + 1)) expect(overlaps(p, q)).toBe(false);
    });
  }
}

describe('配置', () => {
  test.each(Object.values(PRESETS).map((p) => [p.name, p.layout]))('型「%s」は、重なりもはみ出しもない', (_, layout) => expectSound(layout));

  test.each(Object.keys(COLS))('%s の配置から、ほかの画面幅を作り直しても崩れない', (bp) => {
    for (const { layout } of Object.values(PRESETS)) {
      const next = regenerateOthers(layout, bp);
      expect(next.layouts[bp]).toEqual(layout.layouts[bp]);
      expectSound(next);
    }
  });

  test('同じ種類の部品を、いくつでも足せる', () => {
    const one = addPart(DEFAULT_LAYOUT, 'table');
    const two = addPart(one.layout, 'table');
    expect([one.id, two.id]).toEqual(['table-1', 'table-2']);
    expectSound(two.layout);
    expect(addPart(removePart(two.layout, 'table-1'), 'table').id).toBe('table-1');
    expect(updatePart(two.layout, 'table-2', { side: 'a' }).parts.at(-1)).toMatchObject({ id: 'table-2', side: 'a' });
  });

  test('矢印キーで、下の部品と入れ替わり、上で元に戻る', () => {
    const items = [{ i: 'p', x: 0, y: 0, w: 2, h: 5 }, { i: 'q', x: 0, y: 5, w: 2, h: 4 }];
    const y = (list) => Object.fromEntries(list.map((p) => [p.i, p.y]));
    const down = nudge(items, 'p', 'ArrowDown', 2);
    expect(y(down)).toEqual({ q: 0, p: 4 });
    expect(y(nudge(down, 'p', 'ArrowUp', 2))).toEqual({ p: 0, q: 5 });
  });

  test('Shift＋矢印キーでも、最小の大きさより小さくならない', () => {
    const items = [{ i: 'p', x: 0, y: 0, w: 3, h: 4 }];
    expect(stretch(items, 'p', 'ArrowLeft', 12, { minW: 3, minH: 4 })).toEqual(items);
    expect(stretch(items, 'p', 'ArrowDown', 12, { minW: 3, minH: 4 })[0].h).toBe(5);
  });
});

describe('保存した設定', () => {
  const copy = (v) => JSON.parse(JSON.stringify(v));
  test('正しい配置はそのまま使う', () => {
    const { layout } = addPart(PRESETS.single.layout, 'diff');
    expect(sanitizeLayout(copy(layout))).toEqual(layout);
    const empty = { parts: [], layouts: { lg: [], md: [], sm: [], xs: [] } };
    expect(sanitizeLayout(copy(empty))).toEqual(empty);
  });
  test.each([
    [null], ['x'], [{ parts: [] }],
    [{ ...DEFAULT_LAYOUT, parts: DEFAULT_LAYOUT.parts.slice(1) }],
    [{ ...DEFAULT_LAYOUT, parts: DEFAULT_LAYOUT.parts.map((p) => ({ ...p, type: 'toString' })) }],
    [{ ...DEFAULT_LAYOUT, parts: DEFAULT_LAYOUT.parts.map((p) => ({ ...p, side: 'c' })) }],
  ])('壊れた配置 %# は初期配置に戻す', (saved) => expect(sanitizeLayout(saved)).toBe(DEFAULT_LAYOUT));
  test('知らない見た目は初期値に戻す', () => {
    expect(sanitizeLook({ skin: 'nope', tone: 'x' })).toEqual({ skin: 'quest', tone: 'indigo' });
    expect(sanitizeLook({ skin: 'book', tone: 'x' })).toEqual({ skin: 'book', tone: 'washi' });
  });
});

test('部品の種類は、最小の大きさより大きく置かれる', () => {
  for (const { size } of Object.values(PART_TYPES)) {
    expect(size.w).toBeGreaterThanOrEqual(size.minW);
    expect(size.h).toBeGreaterThanOrEqual(size.minH);
  }
});

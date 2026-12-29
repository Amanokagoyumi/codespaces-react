import { describe, expect, test } from 'vitest';
import { COLS, DEFAULT_LAYOUTS, PANELS, PRESETS, addPanel, nudge, removePanel, visiblePanels, withLimits } from './panels';
import { sanitizeLayouts, sanitizeLook } from './prefs';
import { sortIndexes } from './table';

const overlaps = (p, q) => p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;

describe('配置', () => {
  test.each(Object.entries(PRESETS))('型 %s は、重なりも最小の大きさ割れもはみ出しもない', (_, { layouts }) => {
    const ids = visiblePanels(layouts).sort();
    for (const [bp, items] of Object.entries(withLimits(layouts))) {
      expect(items.map((i) => i.i).sort()).toEqual(ids);
      items.forEach((p, n) => {
        expect(p.x + p.w).toBeLessThanOrEqual(COLS[bp]);
        expect(p.w).toBeGreaterThanOrEqual(p.minW);
        expect(p.h).toBeGreaterThanOrEqual(PANELS[p.i].minH);
        for (const q of items.slice(n + 1)) expect(overlaps(p, q)).toBe(false);
      });
    }
  });
  test('部品を外して足すと、いちばん下に入る', () => {
    const next = addPanel(removePanel(DEFAULT_LAYOUTS, 'diff'), 'diff');
    expect(visiblePanels(next).at(-1)).toBe('diff');
    expect(next.sm.at(-1).y).toBe(39); // 隙間は表示するときに詰まる
  });
  test('矢印キーで、下の部品と入れ替わり、上で元に戻る', () => {
    const items = [{ i: 'fileA', x: 0, y: 0, w: 2, h: 5 }, { i: 'fileB', x: 0, y: 5, w: 2, h: 4 }];
    const y = (list) => Object.fromEntries(list.map((p) => [p.i, p.y]));
    const down = nudge(items, 'fileA', 'ArrowDown', 2);
    expect(y(down)).toEqual({ fileB: 0, fileA: 4 });
    expect(y(nudge(down, 'fileA', 'ArrowUp', 2))).toEqual({ fileA: 0, fileB: 5 });
  });
});

describe('保存した設定', () => {
  test('正しい配置はそのまま使う', () => {
    expect(sanitizeLayouts(JSON.parse(JSON.stringify(PRESETS.single.layouts)))).toEqual(PRESETS.single.layouts);
  });
  test.each([[null], ['x'], [{ lg: [] }], [{ ...DEFAULT_LAYOUTS, lg: [{ i: 'toString', x: 0, y: 0, w: 1, h: 1 }] }]])(
    '壊れた配置 %# は初期配置に戻す',
    (saved) => expect(sanitizeLayouts(saved)).toBe(DEFAULT_LAYOUTS),
  );
  test('知らない見た目は標準に戻す', () => {
    expect(sanitizeLook({ skin: 'nope', tone: 'x' })).toEqual({ skin: 'plain', tone: 'white' });
    expect(sanitizeLook({ skin: 'quest', tone: 'x' })).toEqual({ skin: 'quest', tone: 'indigo' });
  });
});

test('並べ替えは数値を大小で比べ、空欄を最後に置く', () => {
  const v = ['10', '', '9', '1,200', 'あ'];
  const run = (dir) => sortIndexes([0, 1, 2, 3, 4], (i) => v[i], dir).map((i) => v[i]);
  expect(run('asc')).toEqual(['9', '10', '1,200', 'あ', '']);
  expect(run('desc').at(-1)).toBe('');
});

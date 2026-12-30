import { moveElement, verticalCompactor } from 'react-grid-layout/core';

export const BREAKPOINTS = { lg: 960, md: 600, sm: 0 };
export const COLS = { lg: 12, md: 6, sm: 2 };

/** 画面に置ける部品。minW は 12 列のときの値。 */
export const PANELS = {
  fileA: { name: '旧ファイル', minW: 3, minH: 4 },
  fileB: { name: '新ファイル', minW: 3, minH: 4 },
  rules: { name: '比べ方', minW: 3, minH: 4 },
  summary: { name: '差分の集計', minW: 3, minH: 3 },
  diff: { name: '差分', minW: 4, minH: 6 },
  tableA: { name: '旧ファイルの表', minW: 3, minH: 5 },
  tableB: { name: '新ファイルの表', minW: 3, minH: 5 },
};

const place = (spec) => Object.entries(spec).map(([i, [x, y, w, h]]) => ({ i, x, y, w, h }));

export const PRESETS = {
  compare: {
    name: '差分を中心に',
    layouts: {
      lg: place({ fileA: [0, 0, 3, 6], fileB: [0, 6, 3, 6], rules: [0, 12, 3, 7], summary: [3, 0, 9, 4], diff: [3, 4, 9, 15] }),
      md: place({ fileA: [0, 0, 3, 6], fileB: [3, 0, 3, 6], summary: [0, 6, 6, 4], diff: [0, 10, 6, 12], rules: [0, 22, 6, 7] }),
      sm: place({ fileA: [0, 0, 2, 6], fileB: [0, 6, 2, 6], summary: [0, 12, 2, 5], diff: [0, 17, 2, 13], rules: [0, 30, 2, 9] }),
    },
  },
  sideBySide: {
    name: '新旧を並べて',
    layouts: {
      lg: place({ fileA: [0, 0, 6, 5], fileB: [6, 0, 6, 5], tableA: [0, 5, 6, 9], tableB: [6, 5, 6, 9], diff: [0, 14, 12, 9] }),
      md: place({ fileA: [0, 0, 3, 6], fileB: [3, 0, 3, 6], tableA: [0, 6, 3, 9], tableB: [3, 6, 3, 9], diff: [0, 15, 6, 10] }),
      sm: place({ fileA: [0, 0, 2, 6], tableA: [0, 6, 2, 9], fileB: [0, 15, 2, 6], tableB: [0, 21, 2, 9], diff: [0, 30, 2, 12] }),
    },
  },
  single: {
    name: '1つのCSVを見る',
    layouts: {
      lg: place({ fileB: [0, 0, 3, 6], tableB: [3, 0, 9, 16] }),
      md: place({ fileB: [0, 0, 6, 5], tableB: [0, 5, 6, 14] }),
      sm: place({ fileB: [0, 0, 2, 6], tableB: [0, 6, 2, 12] }),
    },
  },
};

export const DEFAULT_LAYOUTS = PRESETS.compare.layouts;

const KEYS = ['i', 'x', 'y', 'w', 'h'];
const plain = (item) => Object.fromEntries(KEYS.map((k) => [k, item[k]]));
export const plainLayouts = (layouts) =>
  Object.fromEntries(Object.keys(COLS).map((bp) => [bp, (layouts[bp] ?? []).map(plain)]));

export const visiblePanels = (layouts) => layouts.lg.map((item) => item.i);

/** 列数が少ない画面では、最小幅も同じ割合で縮める。 */
export const withLimits = (layouts) =>
  Object.fromEntries(
    Object.entries(layouts).map(([bp, items]) => [
      bp,
      items.map((item) => {
        const { minW, minH } = PANELS[item.i];
        return { ...item, minW: Math.max(1, Math.ceil((minW * COLS[bp]) / 12)), minH };
      }),
    ]),
  );

export const addPanel = (layouts, id) =>
  Object.fromEntries(
    Object.entries(layouts).map(([bp, items]) => {
      const bottom = items.reduce((max, item) => Math.max(max, item.y + item.h), 0);
      const w = bp === 'lg' ? Math.max(6, PANELS[id].minW) : COLS[bp];
      return [bp, [...items, { i: id, x: 0, y: bottom, w, h: Math.max(6, PANELS[id].minH) }]];
    }),
  );

export const removePanel = (layouts, id) =>
  Object.fromEntries(Object.entries(layouts).map(([bp, items]) => [bp, items.filter((item) => item.i !== id)]));

/** 矢印キーでの移動。上下は、隣の部品と入れ替わる位置まで一度に動かす。 */
export function nudge(items, id, key, cols) {
  const layout = items.map((item) => ({ ...item }));
  const me = layout.find((item) => item.i === id);
  const overlapping = layout.filter((o) => o !== me && o.x < me.x + me.w && me.x < o.x + o.w);
  let { x, y } = me;
  if (key === 'ArrowLeft') x = Math.max(0, x - 1);
  if (key === 'ArrowRight') x = Math.min(cols - me.w, x + 1);
  if (key === 'ArrowUp') y = Math.max(0, ...overlapping.filter((o) => o.y < me.y).map((o) => o.y));
  if (key === 'ArrowDown') {
    const below = overlapping.filter((o) => o.y > me.y).sort((p, q) => p.y - q.y)[0];
    if (!below) return items;
    // 下の部品を先に自分の位置へ引き上げると、入れ替わりになる
    const moved = moveElement(layout, below, below.x, me.y, true, false, 'vertical', cols);
    return verticalCompactor.compact(moved, cols).map(plain);
  }
  if (x === me.x && y === me.y) return items;
  const moved = moveElement(layout, me, x, y, true, false, 'vertical', cols);
  return verticalCompactor.compact(moved, cols).map(plain);
}

/** Shift + 矢印キーでの大きさの変更。 */
export function stretch(items, id, key, cols, limits) {
  const next = items.map((item) => {
    if (item.i !== id) return { ...item };
    const dw = { ArrowRight: 1, ArrowLeft: -1 }[key] ?? 0;
    const dh = { ArrowDown: 1, ArrowUp: -1 }[key] ?? 0;
    return {
      ...item,
      w: Math.min(cols - item.x, Math.max(limits.minW, item.w + dw)),
      h: Math.max(limits.minH, item.h + dh),
    };
  });
  return verticalCompactor.compact(next, cols).map(plain);
}

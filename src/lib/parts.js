import { correctBounds, moveElement, verticalCompactor } from 'react-grid-layout/core';

/** 画面の幅ごとの列数。見る画面と変更する画面で同じ値を使い、「変更中の見た目＝使うときの見た目」にする。 */
export const BREAKPOINTS = { lg: 1000, md: 700, sm: 480, xs: 0 };
export const COLS = { lg: 12, md: 8, sm: 4, xs: 1 };
export const BP_LABEL = { lg: 'PC', md: 'タブレット', sm: '小型タブレット', xs: 'スマホ' };

export const SIDES = { a: '旧ファイル', b: '新ファイル' };

/**
 * 置ける部品の種類。ここに1件足し、App.jsx の renderPart に中身を足すと、
 * 部品の一覧・設定・配置に反映される。size の w と minW は12列のときの値。
 */
export const PART_TYPES = {
  file: { name: 'ファイル', glyph: '↥', size: { w: 3, h: 6, minW: 3, minH: 4 }, hasSide: true },
  rules: { name: '比べ方', glyph: '≒', size: { w: 3, h: 7, minW: 3, minH: 4 } },
  summary: { name: '差分の集計', glyph: '±', size: { w: 9, h: 4, minW: 3, minH: 3 } },
  diff: { name: '差分', glyph: '⇄', size: { w: 12, h: 12, minW: 4, minH: 7 } },
  table: { name: 'CSVの表', glyph: '▦', size: { w: 6, h: 10, minW: 4, minH: 7 }, hasSide: true },
};

const PARTS = {
  fileA: { type: 'file', label: '旧ファイル', side: 'a' },
  fileB: { type: 'file', label: '新ファイル', side: 'b' },
  rules: { type: 'rules', label: '比べ方' },
  summary: { type: 'summary', label: '差分の集計' },
  diff: { type: 'diff', label: '差分' },
  tableA: { type: 'table', label: '旧ファイルの表', side: 'a' },
  tableB: { type: 'table', label: '新ファイルの表', side: 'b' },
};

const place = (spec) => Object.entries(spec).map(([i, [x, y, w, h]]) => ({ i, x, y, w, h }));

/** 狭い画面用に、上から順に全幅で積む。 */
const stack = (heights, w) => {
  let y = 0;
  return Object.entries(heights).map(([i, h]) => {
    const item = { i, x: 0, y, w, h };
    y += h;
    return item;
  });
};

const preset = (name, lg, md, narrow) => ({
  name,
  layout: {
    parts: Object.keys(lg).map((id) => ({ id, ...PARTS[id] })),
    layouts: { lg: place(lg), md: place(md), sm: stack(narrow, COLS.sm), xs: stack(narrow, COLS.xs) },
  },
});

export const PRESETS = {
  compare: preset(
    '差分を中心に',
    { fileA: [0, 0, 3, 6], fileB: [0, 6, 3, 6], rules: [0, 12, 3, 8], summary: [3, 0, 9, 4], diff: [3, 4, 9, 16] },
    { fileA: [0, 0, 4, 6], fileB: [4, 0, 4, 6], summary: [0, 6, 8, 4], diff: [0, 10, 8, 13], rules: [0, 23, 8, 7] },
    { fileA: 6, fileB: 6, summary: 6, diff: 14, rules: 9 },
  ),
  sideBySide: preset(
    '新旧を並べて',
    { fileA: [0, 0, 6, 5], fileB: [6, 0, 6, 5], tableA: [0, 5, 6, 11], tableB: [6, 5, 6, 11], diff: [0, 16, 12, 11] },
    { fileA: [0, 0, 4, 6], fileB: [4, 0, 4, 6], tableA: [0, 6, 4, 11], tableB: [4, 6, 4, 11], diff: [0, 17, 8, 12] },
    { fileA: 6, tableA: 11, fileB: 6, tableB: 11, diff: 14 },
  ),
  single: preset(
    '1つのCSVを見る',
    { fileB: [0, 0, 3, 6], tableB: [3, 0, 9, 18] },
    { fileB: [0, 0, 8, 5], tableB: [0, 5, 8, 16] },
    { fileB: 6, tableB: 15 },
  ),
};

export const DEFAULT_LAYOUT = PRESETS.compare.layout;

const mapLayouts = (layouts, fn) => Object.fromEntries(Object.entries(layouts).map(([bp, items]) => [bp, fn(items, bp)]));

/** 保存する形（i, x, y, w, h だけ）にそろえる。 */
const plain = ({ i, x, y, w, h }) => ({ i, x, y, w, h });
export const plainLayouts = (layouts) => mapLayouts(layouts, (items) => items.map(plain));

export const limitsOf = (type, bp) => {
  const { minW, minH } = PART_TYPES[type].size;
  return { minW: Math.max(1, Math.ceil((minW * COLS[bp]) / COLS.lg)), minH };
};

/** 最小の大きさは保存せず、部品の種類から毎回つける。 */
export function withLimits({ parts, layouts }) {
  const typeOf = Object.fromEntries(parts.map((p) => [p.id, p.type]));
  return mapLayouts(layouts, (items, bp) => items.map((item) => ({ ...item, ...limitsOf(typeOf[item.i], bp) })));
}

export function addPart({ parts, layouts }, type) {
  const { name, size, hasSide } = PART_TYPES[type];
  let n = 1;
  while (parts.some((p) => p.id === `${type}-${n}`)) n += 1;
  const id = `${type}-${n}`;
  const part = { id, type, label: name, ...(hasSide && { side: 'b' }) };
  return {
    id,
    layout: {
      parts: [...parts, part],
      layouts: mapLayouts(layouts, (items, bp) => {
        const y = items.reduce((max, item) => Math.max(max, item.y + item.h), 0);
        return [...items, { i: id, x: 0, y, w: bp === 'lg' ? size.w : COLS[bp], h: size.h }];
      }),
    },
  };
}

export const removePart = ({ parts, layouts }, id) => ({
  parts: parts.filter((p) => p.id !== id),
  layouts: mapLayouts(layouts, (items) => items.filter((item) => item.i !== id)),
});

export const updatePart = (layout, id, change) => ({
  ...layout,
  parts: layout.parts.map((p) => (p.id === id ? { ...p, ...change } : p)),
});

/** 今の画面幅の配置をもとに、ほかの画面幅の配置を作り直す。 */
export function regenerateOthers({ parts, layouts }, from) {
  const typeOf = Object.fromEntries(parts.map((p) => [p.id, p.type]));
  const ordered = [...layouts[from]].sort((p, q) => p.y - q.y || p.x - q.x);
  return {
    parts,
    layouts: mapLayouts(layouts, (items, bp) => {
      if (bp === from) return items;
      const cols = COLS[bp];
      const ratio = cols / COLS[from];
      const scaled = ordered.map((item) => {
        const w = cols <= COLS.sm ? cols : Math.min(cols, Math.max(limitsOf(typeOf[item.i], bp).minW, Math.round(item.w * ratio)));
        return { ...item, w, x: Math.min(cols - w, Math.round(item.x * ratio)) };
      });
      return verticalCompactor.compact(correctBounds(scaled, { cols }), cols).map(plain);
    }),
  };
}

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

import { diffArrays } from 'diff';

export const STATUS = {
  added: { label: '追加', mark: '＋' },
  removed: { label: '削除', mark: '－' },
  changed: { label: '変更', mark: '～' },
  same: { label: '一致', mark: '＝' },
};

export function makeNormalizer({ trim, ignoreCase, ignoreWidth } = {}) {
  return (value) => {
    let v = value;
    if (ignoreWidth) v = v.normalize('NFKC');
    if (trim) v = v.trim();
    if (ignoreCase) v = v.toLowerCase();
    return v;
  };
}

/** 新しい側の並びを基準に、消えた列は元の位置の近くへ差し込む。 */
export function matchColumns(headersA, headersB) {
  const indexA = new Map(headersA.map((name, i) => [name, i]));
  const columns = headersB.map((name, b) => {
    const a = indexA.get(name) ?? -1;
    return { name, a, b, state: a < 0 ? 'added' : 'both' };
  });
  const inB = new Set(headersB);
  headersA.forEach((name, a) => {
    if (inB.has(name)) return;
    const before = a === 0 ? -1 : columns.findIndex((c) => c.a === a - 1);
    columns.splice(before + 1, 0, { name, a, b: -1, state: 'removed' });
  });
  return columns;
}

/** 両方のファイルで空欄も重複もない、最初の共通列をキーの候補にする。 */
export function suggestKeys(a, b) {
  const isUnique = (rows, i) => {
    const values = new Set(rows.map((r) => r[i]));
    return rows.length > 0 && values.size === rows.length && !values.has('');
  };
  const name = a.headers.find((h, i) => {
    const j = b.headers.indexOf(h);
    return j >= 0 && isUnique(a.rows, i) && isUnique(b.rows, j);
  });
  return name === undefined ? [] : [name];
}

/** 旧 → 新 の対応 (pairs) を、新しい側の並び順に、消えた行を元の位置の近くへ差し込んで並べる。 */
function mergeOrder(countA, countB, partnerOfA) {
  const partnerOfB = new Array(countB).fill(-1);
  const removedAfter = new Map();
  let anchor = -1;
  for (let i = 0; i < countA; i += 1) {
    if (partnerOfA[i] >= 0) {
      anchor = partnerOfA[i];
      partnerOfB[anchor] = i;
    } else {
      if (!removedAfter.has(anchor)) removedAfter.set(anchor, []);
      removedAfter.get(anchor).push([i, -1]);
    }
  }
  const pairs = [...(removedAfter.get(-1) ?? [])];
  for (let j = 0; j < countB; j += 1) {
    pairs.push([partnerOfB[j], j]);
    for (const removed of removedAfter.get(j) ?? []) pairs.push(removed);
  }
  return pairs;
}

function pairByKey(a, b, keyColumns, norm) {
  const keyOf = (row, side) => JSON.stringify(keyColumns.map((c) => norm(row[c[side]])));
  const waiting = new Map();
  b.rows.forEach((row, j) => {
    const key = keyOf(row, 'b');
    if (!waiting.has(key)) waiting.set(key, []);
    waiting.get(key).push(j);
  });
  const duplicates = new Set();
  for (const [key, list] of waiting) if (list.length > 1) duplicates.add(key);

  const seenA = new Set();
  const used = new Map();
  const partnerOfA = a.rows.map((row) => {
    const key = keyOf(row, 'a');
    if (seenA.has(key)) duplicates.add(key);
    seenA.add(key);
    const n = used.get(key) ?? 0;
    used.set(key, n + 1);
    return waiting.get(key)?.[n] ?? -1;
  });
  return { pairs: mergeOrder(a.rows.length, b.rows.length, partnerOfA), duplicateKeys: duplicates.size };
}

/** キーがないときは行の並びを比べ、同じ場所で消えて増えた行は、半分以上のセルが同じなら「変更」とみなす。 */
function pairByOrder(a, b, common, norm, limits) {
  const lineOf = (row, side) => JSON.stringify(common.map((c) => norm(row[c[side]])));
  const linesA = a.rows.map((r) => lineOf(r, 'a'));
  const linesB = b.rows.map((r) => lineOf(r, 'b'));
  const chunks = diffArrays(linesA, linesB, limits);

  if (!chunks) {
    const length = Math.max(linesA.length, linesB.length);
    return {
      approximate: true,
      pairs: Array.from({ length }, (_, i) => [i < linesA.length ? i : -1, i < linesB.length ? i : -1]),
    };
  }

  const similar = (i, j) => {
    const hits = common.filter((c) => norm(a.rows[i][c.a]) === norm(b.rows[j][c.b])).length;
    return hits * 2 >= common.length;
  };
  const pairs = [];
  let i = 0;
  let j = 0;
  let gone = [];
  let came = [];
  const flush = () => {
    let next = 0;
    for (const x of gone) {
      const hit = next < came.length && similar(x, came[next]);
      pairs.push([x, hit ? came[next] : -1]);
      if (hit) next += 1;
    }
    for (; next < came.length; next += 1) pairs.push([-1, came[next]]);
    gone = [];
    came = [];
  };
  for (const { added, removed, value } of chunks) {
    if (!added && !removed) flush();
    for (let n = 0; n < value.length; n += 1) {
      if (removed) gone.push(i++);
      else if (added) came.push(j++);
      else pairs.push([i++, j++]);
    }
  }
  flush();
  return { approximate: false, pairs };
}

/**
 * @param a 旧ファイル { headers, rows }
 * @param b 新ファイル { headers, rows }
 * @param options.keys 行を対応づける列名。空なら行の並びで比べる。
 */
export function diffTables(a, b, { keys = [], limits = { maxEditLength: 5000, timeout: 3000 }, ...rules } = {}) {
  const norm = makeNormalizer(rules);
  const columns = matchColumns(a.headers, b.headers);
  const common = columns.filter((c) => c.state === 'both');
  const keyColumns = common.filter((c) => keys.includes(c.name));

  const matched = keyColumns.length
    ? { approximate: false, ...pairByKey(a, b, keyColumns, norm) }
    : { duplicateKeys: 0, ...pairByOrder(a, b, common, norm, limits) };

  const counts = { added: 0, removed: 0, changed: 0, same: 0 };
  const rows = matched.pairs.map(([i, j]) => {
    const changed = new Set();
    let status;
    if (i < 0) status = 'added';
    else if (j < 0) status = 'removed';
    else {
      columns.forEach((c, n) => {
        if (c.state === 'both' && norm(a.rows[i][c.a]) !== norm(b.rows[j][c.b])) changed.add(n);
      });
      status = changed.size ? 'changed' : 'same';
    }
    counts[status] += 1;
    return { status, a: i, b: j, changed };
  });

  return {
    mode: keyColumns.length ? 'key' : 'order',
    columns,
    rows,
    counts,
    duplicateKeys: matched.duplicateKeys,
    approximate: matched.approximate,
  };
}

export function cellPair(row, column, a, b) {
  return {
    before: row.a >= 0 && column.a >= 0 ? a.rows[row.a][column.a] : null,
    after: row.b >= 0 && column.b >= 0 ? b.rows[row.b][column.b] : null,
  };
}

/** 書き出し用の表。値は新しい側（削除行だけは旧い側）を使い、変更点は最後の列にまとめる。 */
export function diffToTable(diff, rows, a, b) {
  const head = ['状態', ...diff.columns.map((c) => c.name), '変更内容'];
  return [
    head,
    ...rows.map((row) => {
      const cells = diff.columns.map((c) => cellPair(row, c, a, b));
      const notes = [...row.changed].map((n) => `${diff.columns[n].name}: ${cells[n].before} → ${cells[n].after}`);
      return [STATUS[row.status].label, ...cells.map((c) => c.after ?? c.before ?? ''), notes.join(' / ')];
    }),
  ];
}

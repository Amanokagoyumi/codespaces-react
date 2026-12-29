import { useDeferredValue, useMemo, useState } from 'react';
import { toCsv, toTsv } from '../lib/csv';
import { STATUS, cellPair, diffToTable } from '../lib/diff';
import { columnWidth, nextSort, sortIndexes } from '../lib/table';
import VirtualTable from './VirtualTable';

const STATUS_COLUMN = -1;
const ORDER = Object.keys(STATUS);
const COLUMN_BADGE = { added: { tone: 'added', text: '増えた列' }, removed: { tone: 'removed', text: 'なくなった列' } };

function Cell({ status, isChanged, before, after }) {
  if (isChanged) {
    return (
      <td className="is-changed" title={`${before} → ${after}`}>
        <del>{before || '（空欄）'}</del>
        <span aria-hidden="true" className="arrow">→</span>
        <ins>{after || '（空欄）'}</ins>
      </td>
    );
  }
  const value = (status === 'removed' ? before : after) ?? before ?? '';
  return <td title={value}>{value}</td>;
}

export default function DiffPanel({ diff, a, b }) {
  const [shown, setShown] = useState({ added: true, removed: true, changed: true, same: false });
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(null);
  const [message, setMessage] = useState('');
  const needle = useDeferredValue(query).trim().toLowerCase();

  const columns = useMemo(() => [
    { id: STATUS_COLUMN, label: '状態', width: 6, className: 'stick' },
    ...diff.columns.map((c, n) => ({
      id: n,
      label: c.name,
      badge: COLUMN_BADGE[c.state],
      width: columnWidth(c.name + (COLUMN_BADGE[c.state]?.text ?? ''), diff.rows.length, (r) => {
        const { before, after } = cellPair(diff.rows[r], c, a, b);
        return diff.rows[r].changed.has(n) ? `${before || '（空欄）'} → ${after || '（空欄）'}` : after ?? before ?? '';
      }),
    })),
  ], [diff, a, b]);

  const active = sort && sort.column < diff.columns.length ? sort : null;
  const rows = useMemo(() => {
    let list = diff.rows.map((_, i) => i).filter((i) => shown[diff.rows[i].status]);
    if (needle) {
      list = list.filter((i) => diff.columns.some((c) => {
        const { before, after } = cellPair(diff.rows[i], c, a, b);
        return before?.toLowerCase().includes(needle) || after?.toLowerCase().includes(needle);
      }));
    }
    if (!active) return list;
    const valueOf = (i) => {
      if (active.column === STATUS_COLUMN) return String(ORDER.indexOf(diff.rows[i].status));
      const { before, after } = cellPair(diff.rows[i], diff.columns[active.column], a, b);
      return after ?? before ?? '';
    };
    return sortIndexes(list, valueOf, active.direction);
  }, [diff, a, b, shown, needle, active]);

  const output = () => diffToTable(diff, rows.map((i) => diff.rows[i]), a, b);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toTsv(output()));
      setMessage(`${rows.length.toLocaleString()}行をコピーしました。表計算ソフトに貼り付けられます。`);
    } catch {
      setMessage('コピーできませんでした。ブラウザの設定で許可されているか確認してください。');
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(output())], { type: 'text/csv;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: '差分.csv' });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(`${rows.length.toLocaleString()}行を「差分.csv」に書き出しました。`);
  };

  const noDifference = diff.counts.added + diff.counts.removed + diff.counts.changed === 0;

  return (
    <div className="stack fill">
      <div className="row">
        <div className="chips" role="group" aria-label="表示する行">
          {ORDER.map((id) => (
            <label key={id} className={`chip st-${id}`}>
              <input type="checkbox" checked={shown[id]} onChange={(e) => setShown({ ...shown, [id]: e.target.checked })} />
              {STATUS[id].label} {diff.counts[id].toLocaleString()}
            </label>
          ))}
        </div>
        <input type="search" className="grow" placeholder="差分の中を検索" aria-label="差分の中を検索" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="button" onClick={copy} disabled={!rows.length}>コピー</button>
        <button type="button" onClick={download} disabled={!rows.length}>CSVに書き出す</button>
      </div>
      <p className="message" role="status">{message}</p>
      <VirtualTable
        label="差分の表"
        columns={columns}
        rows={rows}
        sort={active}
        onSort={(c) => setSort((s) => nextSort(s, c))}
        empty={noDifference && !needle ? 'ちがいはありません。' : '条件に合う行はありません。'}
        renderRow={(i, n) => {
          const row = diff.rows[i];
          return (
            <tr key={i} aria-rowindex={n + 2} className={`st-${row.status}`}>
              <th scope="row" className="stick state">
                <span aria-hidden="true">{STATUS[row.status].mark}</span> {STATUS[row.status].label}
              </th>
              {diff.columns.map((c, k) => (
                <Cell key={k} status={row.status} isChanged={row.changed.has(k)} {...cellPair(row, c, a, b)} />
              ))}
            </tr>
          );
        }}
      />
    </div>
  );
}

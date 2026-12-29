import { useDeferredValue, useMemo, useState } from 'react';
import { columnWidth, nextSort, sortIndexes } from '../lib/table';
import VirtualTable from './VirtualTable';

export default function TablePanel({ label, table }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(null);
  const needle = useDeferredValue(query).trim().toLowerCase();

  const columns = useMemo(() => [
    { id: -1, label: '行', width: 4.5, sortable: false, className: 'num stick' },
    ...table.headers.map((name, i) => ({
      id: i,
      label: name,
      width: columnWidth(name, table.rows.length, (r) => table.rows[r][i]),
    })),
  ], [table]);

  const active = sort && sort.column < table.headers.length ? sort : null;
  const rows = useMemo(() => {
    const all = table.rows.map((_, i) => i);
    const hits = needle ? all.filter((i) => table.rows[i].some((v) => v.toLowerCase().includes(needle))) : all;
    return active ? sortIndexes(hits, (i) => table.rows[i][active.column], active.direction) : hits;
  }, [table, needle, active]);

  return (
    <div className="stack fill">
      <div className="row">
        <input type="search" className="grow" placeholder="表の中を検索" aria-label={`${label}の中を検索`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <span className="muted" role="status">{rows.length.toLocaleString()} / {table.rows.length.toLocaleString()}行</span>
      </div>
      <VirtualTable
        label={label}
        columns={columns}
        rows={rows}
        sort={active}
        onSort={(c) => setSort((s) => nextSort(s, c))}
        empty={needle ? '検索に合う行はありません。' : '行がありません。ファイルを取り込んでください。'}
        renderRow={(i, n) => (
          <tr key={i} aria-rowindex={n + 2}>
            <th scope="row" className="num stick">{i + 1}</th>
            {table.rows[i].map((v, c) => <td key={c} title={v}>{v}</td>)}
          </tr>
        )}
      />
    </div>
  );
}

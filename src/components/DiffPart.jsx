import { gridExpandedSortedRowIdsSelector, useGridApiRef } from '@mui/x-data-grid';
import { useMemo, useState } from 'react';
import { columnWidth, comparatorFor, gridColumn } from '../lib/columns';
import { toCsv, toTsv } from '../lib/csv';
import { STATUS, cellPair, diffToTable } from '../lib/diff';
import CsvGrid from './CsvGrid';
import RowDialog from './RowDialog';

const ORDER = Object.keys(STATUS);
const COLUMN_NOTE = { added: '（増えた列）', removed: '（なくなった列）' };
const orBlank = (text) => text || '（空欄）';

const Change = ({ before, after }) => (
  <>
    <del>{orBlank(before)}</del>
    <span aria-hidden="true" className="arrow">→</span>
    <ins>{orBlank(after)}</ins>
  </>
);

const StatusMark = ({ status }) => (
  <span className={`state st-${status}`}><span aria-hidden="true">{STATUS[status].mark}</span> {STATUS[status].label}</span>
);

export default function DiffPart({ label, diff, a, b, notify }) {
  const apiRef = useGridApiRef();
  const [shown, setShown] = useState({ added: true, removed: true, changed: true, same: false });
  const [openRow, setOpenRow] = useState(null);

  const columns = useMemo(() => {
    const textsOf = (row, column) => {
      const { before, after } = cellPair(row, column, a, b);
      return [before, after].filter((t) => t !== null);
    };
    return [
      {
        field: 'status',
        headerName: '状態',
        type: 'singleSelect',
        width: 96,
        valueOptions: ORDER.map((value) => ({ value, label: STATUS[value].label })),
        getSortComparator: (direction) => (p, q) => comparatorFor(direction)(ORDER.indexOf(p), ORDER.indexOf(q)),
        getApplyQuickFilterFn: () => null,
        renderCell: ({ value }) => <StatusMark status={value} />,
      },
      ...diff.columns.map((c, n) => {
        const name = c.name + (COLUMN_NOTE[c.state] ?? '');
        return gridColumn({
          field: `c${n}`,
          name,
          values: diff.rows.flatMap((row) => textsOf(row, c)),
          textsAt: (row) => textsOf(row, c),
          width: columnWidth(name, diff.rows.length, (r) => {
            const texts = textsOf(diff.rows[r], c);
            return diff.rows[r].changed.has(n) ? texts.map(orBlank).join(' → ') : texts.at(-1) ?? '';
          }),
          renderCell: ({ row, formattedValue }) =>
            row.changed.has(n) ? <Change {...cellPair(row, c, a, b)} /> : formattedValue,
        });
      }),
    ];
  }, [diff, a, b]);

  const all = useMemo(() => diff.rows.map((row, id) => ({ id, ...row })), [diff]);
  const rows = useMemo(() => all.filter((row) => shown[row.status]), [all, shown]);

  /** 画面の検索・絞り込み・並べ替えのとおりに書き出す。 */
  const output = () => {
    const picked = gridExpandedSortedRowIdsSelector(apiRef).map((id) => all[id]);
    return { count: picked.length.toLocaleString(), table: diffToTable(diff, picked, a, b) };
  };
  const copy = async () => {
    const { count, table } = output();
    try {
      await navigator.clipboard.writeText(toTsv(table));
      notify(`${count}行をコピーしました。表計算ソフトに貼り付けられます。`);
    } catch {
      notify('コピーできませんでした。ブラウザの設定で許可されているか確認してください。', 'error');
    }
  };
  const download = () => {
    const { count, table } = output();
    const url = URL.createObjectURL(new Blob([toCsv(table)], { type: 'text/csv;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: '差分.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`${count}行を「差分.csv」に書き出しました。`);
  };

  const noDifference = diff.counts.added + diff.counts.removed + diff.counts.changed === 0;

  return (
    <div className="stack fill">
      <div className="chips" role="group" aria-label="表示する行">
        {ORDER.map((id) => (
          <label key={id} className={`chip st-${id}`}>
            <input type="checkbox" checked={shown[id]} onChange={(e) => setShown({ ...shown, [id]: e.target.checked })} />
            {STATUS[id].label} {diff.counts[id].toLocaleString()}
          </label>
        ))}
      </div>
      <CsvGrid
        apiRef={apiRef}
        label={label}
        columns={columns}
        rows={rows}
        onOpen={setOpenRow}
        noRows={noDifference ? 'ちがいはありません。' : '表示する行がありません。'}
        getRowClassName={({ row }) => `st-${row.status}`}
        getCellClassName={({ row, field }) => (row.changed.has(Number(field.slice(1))) ? 'is-changed' : '')}
        tools={(
          <>
            <button type="button" className="small" onClick={copy} disabled={!rows.length}>コピー</button>
            <button type="button" className="small" onClick={download} disabled={!rows.length}>CSVに書き出す</button>
          </>
        )}
      />
      <RowDialog
        open={openRow !== null}
        title={openRow ? `${STATUS[openRow.status].label}の行` : ''}
        items={openRow ? diff.columns.map((c, n) => {
          const pair = cellPair(openRow, c, a, b);
          return { name: c.name, content: openRow.changed.has(n) ? <Change {...pair} /> : orBlank(pair.after ?? pair.before) };
        }) : []}
        onClose={() => setOpenRow(null)}
      />
    </div>
  );
}

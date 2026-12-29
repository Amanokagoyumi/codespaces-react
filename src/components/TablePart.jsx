import { useMemo, useState } from 'react';
import { columnWidth, gridColumn } from '../lib/columns';
import CsvGrid from './CsvGrid';
import RowDialog from './RowDialog';

export default function TablePart({ label, table }) {
  const [openRow, setOpenRow] = useState(null);

  const columns = useMemo(() => [
    { field: 'id', headerName: '行', type: 'number', width: 70, headerAlign: 'left', getApplyQuickFilterFn: () => null },
    ...table.headers.map((name, i) => gridColumn({
      field: `c${i}`,
      name,
      values: table.rows.map((r) => r[i]),
      textsAt: (row) => [row.cells[i]],
      width: columnWidth(name, table.rows.length, (r) => table.rows[r][i]),
    })),
  ], [table]);
  const rows = useMemo(() => table.rows.map((cells, i) => ({ id: i + 1, cells })), [table]);

  return (
    <>
      <CsvGrid label={label} columns={columns} rows={rows} onOpen={setOpenRow} noRows="行がありません。ファイルを取り込んでください。" />
      <RowDialog
        open={openRow !== null}
        title={`${label} ${openRow?.id ?? ''}行目`}
        items={openRow ? table.headers.map((name, i) => ({ name, content: openRow.cells[i] || <span className="muted">（空欄）</span> })) : []}
        onClose={() => setOpenRow(null)}
      />
    </>
  );
}

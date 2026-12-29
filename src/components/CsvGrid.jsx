import { ColumnsPanelTrigger, DataGrid, FilterPanelTrigger, QuickFilter, QuickFilterControl, Toolbar } from '@mui/x-data-grid';
import { jaJP } from '@mui/x-data-grid/locales';
import { useState } from 'react';
import { play } from '../lib/sound';

const PAGE_SIZES = [25, 50, 100];
const INITIAL_STATE = { pagination: { paginationModel: { pageSize: 50 } } };
const LOCALE = {
  ...jaJP.components.MuiDataGrid.defaultProps.localeText,
  paginationDisplayedRows: ({ from, to, count }) => `${from.toLocaleString()}–${to.toLocaleString()}行 ／ 全${count.toLocaleString()}行`,
};

function GridTools({ children, roomy, onRoomy }) {
  return (
    <Toolbar>
      <QuickFilter defaultExpanded debounceMs={200} className="grow">
        <QuickFilterControl
          render={({ ref, value, onChange, onKeyDown }) => (
            <input
              ref={ref} type="text" className="search" role="searchbox" value={value}
              onChange={onChange} onKeyDown={onKeyDown}
              aria-label="すべての列から検索" placeholder="すべての列から検索"
            />
          )}
        />
      </QuickFilter>
      <FilterPanelTrigger
        render={(props, { filterCount }) => (
          <button type="button" {...props} className="small">絞り込み{filterCount > 0 && `（${filterCount}）`}</button>
        )}
      />
      <ColumnsPanelTrigger render={(props) => <button type="button" {...props} className="small">列</button>} />
      <button type="button" className="small" aria-pressed={roomy} onClick={() => onRoomy(!roomy)}>行を高く</button>
      {children}
    </Toolbar>
  );
}

/** 検索・絞り込み・列の表示切り替え・行の高さの変更ができる表。行を押すか Enter で onOpen を呼ぶ。 */
export default function CsvGrid({ label, tools, noRows, onOpen, ...rest }) {
  const [roomy, setRoomy] = useState(false);
  return (
    <div className="grid-host">
      <DataGrid
        aria-label={label}
        disableRowSelectionOnClick
        pageSizeOptions={PAGE_SIZES}
        initialState={INITIAL_STATE}
        density={roomy ? 'comfortable' : 'compact'}
        onRowClick={({ row }) => {
          play('cursor');
          onOpen(row);
        }}
        onCellKeyDown={({ row }, e) => {
          if (e.key === 'Enter') onOpen(row);
          if (e.key.startsWith('Arrow')) play('cursor');
        }}
        showToolbar
        slots={{ toolbar: GridTools }}
        slotProps={{ toolbar: { children: tools, roomy, onRoomy: setRoomy } }}
        localeText={{ ...LOCALE, noRowsLabel: noRows }}
        {...rest}
      />
    </div>
  );
}

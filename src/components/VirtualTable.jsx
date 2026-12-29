import { useEffect, useRef, useState } from 'react';

const ROW = 34;
const OVERSCAN = 8;

/**
 * 見えている行だけを描く表。行の高さは固定。
 * columns: [{ id, label, width(em), badge, sortable }]
 */
export default function VirtualTable({ label, columns, rows, renderRow, sort, onSort, empty }) {
  const box = useRef(null);
  const [view, setView] = useState({ top: 0, height: 600 });

  useEffect(() => {
    const el = box.current;
    const measure = () => setView((v) => ({ ...v, height: el.clientHeight || 600 }));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 行が減ったあとに、空の位置を表示したままにしない
  const top = Math.min(view.top, Math.max(0, rows.length * ROW - view.height + ROW));
  const first = Math.max(0, Math.floor(top / ROW) - OVERSCAN);
  const last = Math.min(rows.length, Math.ceil((top + view.height) / ROW) + OVERSCAN);
  const ariaSort = (id) =>
    sort?.column === id ? { asc: 'ascending', desc: 'descending' }[sort.direction] : undefined;

  return (
    <div
      ref={box}
      className="table-box"
      tabIndex={0}
      role="region"
      aria-label={label}
      onScroll={(e) => {
        const { scrollTop } = e.currentTarget;
        setView((v) => ({ ...v, top: scrollTop }));
      }}
    >
      <table
        aria-rowcount={rows.length + 1}
        style={{ '--row': `${ROW}px`, width: `${columns.reduce((sum, c) => sum + c.width, 0)}em` }}
      >
        <colgroup>
          {columns.map((c) => <col key={c.id} style={{ width: `${c.width}em` }} />)}
        </colgroup>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.id} scope="col" aria-sort={ariaSort(c.id)} className={c.className} title={c.label}>
                {c.sortable === false ? c.label : (
                  <button type="button" onClick={() => onSort(c.id)}>
                    <span className="th-text">{c.label}</span>
                    {c.badge && <span className={`tag tag-${c.badge.tone}`}>{c.badge.text}</span>}
                    <span aria-hidden="true" className="sort-mark">
                      {{ asc: '▲', desc: '▼' }[sort?.column === c.id ? sort.direction : ''] ?? ''}
                    </span>
                  </button>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {first > 0 && <tr aria-hidden="true" style={{ height: first * ROW }}><td colSpan={columns.length} /></tr>}
          {rows.slice(first, last).map((row, n) => renderRow(row, first + n))}
          {last < rows.length && (
            <tr aria-hidden="true" style={{ height: (rows.length - last) * ROW }}><td colSpan={columns.length} /></tr>
          )}
        </tbody>
      </table>
      {rows.length === 0 && <p className="empty">{empty}</p>}
    </div>
  );
}

import { useId, useRef, useState } from 'react';
import { ENCODINGS, delimiterName } from '../lib/csv';

export default function FilePanel({ file, table, onFiles, onPaste, onChange }) {
  const id = useId();
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [draft, setDraft] = useState(null);

  if (draft !== null) {
    return (
      <form
        className="stack fill"
        onSubmit={(e) => {
          e.preventDefault();
          onPaste(draft);
          setDraft(null);
        }}
      >
        <label htmlFor={`${id}-paste`}>CSVの文字、または表計算ソフトでコピーした表</label>
        <textarea id={`${id}-paste`} className="grow" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
        <div className="row">
          <button type="submit" className="primary" disabled={!draft.trim()}>取り込む</button>
          <button type="button" onClick={() => setDraft(null)}>やめる</button>
        </div>
      </form>
    );
  }

  return (
    <div
      className={`stack fill drop ${over ? 'is-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]);
      }}
    >
      <div>
        <p className="file-name" title={file.name}>
          {file.name}
          {file.sample && <span className="tag">見本</span>}
        </p>
        <p className="muted">
          {table.rows.length.toLocaleString()}行・{table.headers.length}列
          {table.headers.length > 1 && `・${delimiterName(table.delimiter)}区切り`}
        </p>
      </div>
      <div className="row">
        <button type="button" className="primary" onClick={() => input.current.click()}>ファイルを選ぶ</button>
        <button type="button" onClick={() => setDraft('')}>貼り付け</button>
        <input
          ref={input}
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values"
          multiple
          hidden
          aria-label="CSVファイル"
          onChange={(e) => {
            if (e.target.files.length) onFiles([...e.target.files]);
            e.target.value = '';
          }}
        />
      </div>
      <div className="row">
        <label className="check">
          <input type="checkbox" checked={file.hasHeader} onChange={(e) => onChange({ hasHeader: e.target.checked })} />
          1行目は見出し
        </label>
        {file.bytes && (
          <label className="check">
            文字コード
            <select value={file.encoding} onChange={(e) => onChange({ encoding: e.target.value })}>
              {ENCODINGS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value === 'auto' && file.encoding === 'auto' ? `自動（${file.used.toUpperCase()}）` : o.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {file.error && <p className="warn" role="alert">{file.error}</p>}
      {table.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
      <p className="muted hint">ここに落としても取り込めます。2つ落とすと新旧の両方に入ります。</p>
    </div>
  );
}

import { Button, Checkbox, Textarea } from '@bruceblay/materia-ui';
import { useId, useRef, useState } from 'react';
import { ENCODINGS, delimiterName } from '../lib/csv';

export default function FilePart({ file, table, onFiles, onPaste, onChange }) {
  const id = useId();
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [draft, setDraft] = useState(null);

  if (draft !== null) {
    return (
      // 埋め込みの枠の中ではフォームの送信が止められることがあるので、<form> は使わない
      <div className="stack fill">
        <label htmlFor={`${id}-paste`}>CSVの文字、または表計算ソフトでコピーした表</label>
        <Textarea id={`${id}-paste`} className="grow" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
        <div className="row">
          <Button
            className="primary"
            disabled={!draft.trim()}
            onClick={() => {
              onPaste(draft);
              setDraft(null);
            }}
          >
            取り込む
          </Button>
          <Button onClick={() => setDraft(null)}>やめる</Button>
        </div>
      </div>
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
        <Button className="primary" onClick={() => input.current.click()}>ファイルを選ぶ</Button>
        <Button onClick={() => setDraft('')}>貼り付け</Button>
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
        <Checkbox checked={file.hasHeader} onCheckedChange={(hasHeader) => onChange({ hasHeader })}>1行目は見出し</Checkbox>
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

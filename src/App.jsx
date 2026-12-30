import { useEffect, useMemo, useState } from 'react';
import Board from './components/Board';
import DiffPanel from './components/DiffPanel';
import FilePanel from './components/FilePanel';
import LayoutBar from './components/LayoutBar';
import RulesPanel from './components/RulesPanel';
import SummaryPanel from './components/SummaryPanel';
import TablePanel from './components/TablePanel';
import Wardrobe from './components/Wardrobe';
import { decodeBytes, parseCsv } from './lib/csv';
import { diffTables, suggestKeys } from './lib/diff';
import { visiblePanels } from './lib/panels';
import { loadPrefs, savePrefs } from './lib/prefs';
import { SAMPLE_A, SAMPLE_B } from './lib/sample';
import { findSkin } from './lib/skins';

const fromText = (name, text, extra) => ({ name, text, hasHeader: true, encoding: 'auto', ...extra });

async function fromFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { text, encoding } = decodeBytes(bytes);
  return fromText(file.name, text, { bytes, used: encoding });
}

const useTable = (file) => useMemo(() => parseCsv(file.text, { hasHeader: file.hasHeader }), [file.text, file.hasHeader]);

export default function App() {
  const [prefs] = useState(loadPrefs);
  const [look, setLook] = useState(prefs.look);
  const [layouts, setLayouts] = useState(prefs.layouts);
  const [before, setBefore] = useState(null); // 配置の変更を始めたときの配置。変更中でなければ null
  const [dressing, setDressing] = useState(false);
  const [files, setFiles] = useState(() => ({
    a: fromText('商品一覧_10月.csv', SAMPLE_A, { sample: true }),
    b: fromText('商品一覧_12月.csv', SAMPLE_B, { sample: true }),
  }));
  const [chosenKeys, setChosenKeys] = useState(null); // null は自動で選ぶ
  const [rules, setRules] = useState({ trim: true, ignoreCase: false, ignoreWidth: false });
  const editing = before !== null;

  useEffect(() => {
    document.documentElement.dataset.skin = look.skin;
    document.documentElement.dataset.tone = look.tone;
    // 書体が読み込めなくても、代わりの書体で表示できる
    findSkin(look.skin).loadFont?.().catch(() => {});
  }, [look]);

  useEffect(() => {
    if (!editing) savePrefs({ look, layouts });
  }, [look, layouts, editing]);

  // 部品の外に落としたファイルで、ページごと切り替わってしまうのを防ぐ
  useEffect(() => {
    const stop = (e) => e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
    };
  }, []);

  const a = useTable(files.a);
  const b = useTable(files.b);
  const common = useMemo(() => a.headers.filter((h) => b.headers.includes(h)), [a, b]);
  const keys = useMemo(
    () => (chosenKeys ? chosenKeys.filter((k) => common.includes(k)) : suggestKeys(a, b)),
    [chosenKeys, common, a, b],
  );
  const visible = visiblePanels(layouts);
  const needsDiff = visible.includes('diff') || visible.includes('summary');
  const diff = useMemo(() => (needsDiff ? diffTables(a, b, { keys, ...rules }) : null), [needsDiff, a, b, keys, rules]);

  const patch = (side, change) => setFiles((f) => ({ ...f, [side]: { ...f[side], ...change } }));

  const takeFiles = (side) => async (list) => {
    try {
      if (list.length > 1) {
        const [first, second] = await Promise.all(list.slice(0, 2).map(fromFile));
        setFiles({ a: first, b: second });
      } else {
        const file = await fromFile(list[0]);
        setFiles((f) => ({ ...f, [side]: file }));
      }
      setChosenKeys(null);
    } catch {
      patch(side, { error: 'ファイルを読み込めませんでした。もう一度選んでください。' });
    }
  };

  const filePanel = (side, table) => (
    <FilePanel
      file={files[side]}
      table={table}
      onFiles={takeFiles(side)}
      onPaste={(text) => {
        setFiles((f) => ({ ...f, [side]: fromText('貼り付けた表', text) }));
        setChosenKeys(null);
      }}
      onChange={(change) => {
        if (!change.encoding) return patch(side, change);
        const { text, encoding } = decodeBytes(files[side].bytes, change.encoding);
        return patch(side, { encoding: change.encoding, text, used: encoding });
      }}
    />
  );

  const renderPanel = (id) => {
    switch (id) {
      case 'fileA': return filePanel('a', a);
      case 'fileB': return filePanel('b', b);
      case 'rules':
        return (
          <RulesPanel
            common={common}
            keys={keys}
            onKeys={setChosenKeys}
            rules={rules}
            onRules={setRules}
            onSwap={() => setFiles((f) => ({ a: f.b, b: f.a }))}
          />
        );
      case 'summary': return <SummaryPanel diff={diff} />;
      case 'diff': return <DiffPanel diff={diff} a={a} b={b} />;
      case 'tableA': return <TablePanel label="旧ファイルの表" table={a} />;
      case 'tableB': return <TablePanel label="新ファイルの表" table={b} />;
      default: return null;
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1>きせかえCSV</h1>
        <div className="row">
          <button type="button" aria-expanded={dressing} onClick={() => setDressing(!dressing)}>着せ替え</button>
          <button type="button" aria-expanded={editing} disabled={editing} onClick={() => setBefore(layouts)}>配置を変える</button>
        </div>
      </header>
      {dressing && <Wardrobe look={look} onChange={setLook} />}
      {editing && (
        <LayoutBar
          layouts={layouts}
          onChange={setLayouts}
          onDone={() => setBefore(null)}
          onCancel={() => {
            setLayouts(before);
            setBefore(null);
          }}
        />
      )}
      <main>
        <Board layouts={layouts} editing={editing} onChange={setLayouts} renderPanel={renderPanel} />
        {!visible.length && <p className="empty">部品がありません。「配置を変える」から部品を足してください。</p>}
      </main>
      <footer>CSVの中身はこのブラウザの中だけで処理します。送信も保存もしません。</footer>
    </div>
  );
}

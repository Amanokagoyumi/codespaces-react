import {
  Button, SoundProvider, Tab, Tabs, TabsList, Toaster, Window, createToaster, playSound,
} from '@bruceblay/materia-ui';
import { ThemeProvider } from '@mui/material/styles';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import DiffPart from './components/DiffPart';
import FilePart from './components/FilePart';
import RulesPart from './components/RulesPart';
import SideDrawer from './components/SideDrawer';
import SoundPicker from './components/SoundPicker';
import SummaryPart from './components/SummaryPart';
import TablePart from './components/TablePart';
import UserIcon from './components/UserIcon';
import Wardrobe from './components/Wardrobe';
import { decodeBytes, parseCsv } from './lib/csv';
import { diffTables, suggestKeys } from './lib/diff';
import { resolveFont } from './lib/fonts';
import { OWN_ICON, iconSrc } from './lib/icon';
import { loadPrefs, savePrefs } from './lib/prefs';
import { SAMPLE_A, SAMPLE_B } from './lib/sample';
import { findSkin } from './lib/skins';
import { selectSounds } from './lib/sounds';
import { readTheme } from './lib/theme';

const fromText = (name, text, extra) => ({ name, text, hasHeader: true, encoding: 'auto', ...extra });

async function fromFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { text, encoding } = decodeBytes(bytes);
  return fromText(file.name, text, { bytes, used: encoding });
}

const useTable = (file) => useMemo(() => parseCsv(file.text, { hasHeader: file.hasHeader }), [file.text, file.hasHeader]);

const toaster = createToaster();
/** kind は info・success・error。 */
const notify = (text, kind = 'info') => {
  toaster[kind](text);
};

const PAGES = { '/': 'CSVを見る', '/layout': 'レイアウト変更', '/user': 'ユーザー情報' };

/** どの画面にも共通の枠。取り込んだCSVはここで持つので、画面を移っても消えない。 */
export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [prefs, setPrefs] = useState(loadPrefs);
  const { look, font, name, character, ownIcon, layout, sound, soundSet } = prefs;
  const [theme, setTheme] = useState(readTheme);
  const [draft, setDraft] = useState(null); // レイアウトの下書き。変更がなければ null
  const [dressing, setDressing] = useState(false);
  const [files, setFiles] = useState(() => ({
    a: fromText('商品一覧_10月.csv', SAMPLE_A, { sample: true }),
    b: fromText('商品一覧_12月.csv', SAMPLE_B, { sample: true }),
  }));
  const [chosenKeys, setChosenKeys] = useState(null); // null は自動で選ぶ
  const [rules, setRules] = useState({ trim: true, ignoreCase: false, ignoreWidth: false });

  const change = (part) => setPrefs((p) => ({ ...p, ...part }));

  // 重なって出る部品は body の直下に入るので、見た目は <html> の属性で切り替える
  useLayoutEffect(() => {
    const root = document.documentElement;
    const { family, load } = resolveFont(font, findSkin(look.skin));
    Object.assign(root.dataset, look);
    root.style.setProperty('--font', family);
    setTheme(readTheme());
    // 書体が読み込めなくても、代わりの書体で表示できる
    load?.().catch(() => {});
  }, [look, font]);

  useLayoutEffect(() => selectSounds(soundSet), [soundSet]);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    // 部品の外に落としたファイルで、ページごと切り替わってしまうのを防ぐ
    const stop = (e) => e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
    };
  }, []);

  useEffect(() => {
    document.title = pathname === '/' || !PAGES[pathname] ? 'きせかえCSV' : `${PAGES[pathname]} | きせかえCSV`;
  }, [pathname]);

  /** 「保存」のボタンで確定する設定を保存し、結果を知らせる。 */
  const save = (part, what) => {
    const next = { ...prefs, ...part };
    setPrefs(next);
    if (savePrefs(next)) notify(`${what}を保存しました。`, 'success');
    else notify('ブラウザに保存できませんでした。この画面を閉じるまでは、変更した内容で使えます。', 'error');
  };

  const a = useTable(files.a);
  const b = useTable(files.b);
  const common = useMemo(() => a.headers.filter((h) => b.headers.includes(h)), [a, b]);
  const keys = useMemo(
    () => (chosenKeys ? chosenKeys.filter((k) => common.includes(k)) : suggestKeys(a, b)),
    [chosenKeys, common, a, b],
  );
  const current = pathname === '/layout' ? draft ?? layout : layout;
  const needsDiff = current.parts.some((p) => p.type === 'diff' || p.type === 'summary');
  const diff = useMemo(() => (needsDiff ? diffTables(a, b, { keys, ...rules }) : null), [needsDiff, a, b, keys, rules]);

  const patch = (side, next) => setFiles((f) => ({ ...f, [side]: { ...f[side], ...next } }));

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
      notify('CSVを取り込みました。', 'success');
    } catch {
      playSound('error');
      patch(side, { error: 'ファイルを読み込めませんでした。もう一度選んでください。' });
    }
  };

  const renderPart = (part) => {
    const table = { a, b }[part.side];
    switch (part.type) {
      case 'file':
        return (
          <FilePart
            file={files[part.side]}
            table={table}
            onFiles={takeFiles(part.side)}
            onPaste={(text) => {
              setFiles((f) => ({ ...f, [part.side]: fromText('貼り付けた表', text) }));
              setChosenKeys(null);
            }}
            onChange={(next) => {
              if (!next.encoding) return patch(part.side, next);
              const { text, encoding } = decodeBytes(files[part.side].bytes, next.encoding);
              return patch(part.side, { encoding: next.encoding, text, used: encoding });
            }}
          />
        );
      case 'rules':
        return (
          <RulesPart
            common={common}
            keys={keys}
            onKeys={setChosenKeys}
            rules={rules}
            onRules={setRules}
            onSwap={() => setFiles((f) => ({ a: f.b, b: f.a }))}
          />
        );
      case 'summary': return <SummaryPart diff={diff} />;
      // 列が変わったら、列の表示や絞り込みの状態を作り直す
      case 'diff': return <DiffPart key={diff.columns.map((c) => c.name).join('\n')} label={part.label} diff={diff} a={a} b={b} notify={notify} />;
      case 'table': return <TablePart key={table.headers.join('\n')} label={part.label} table={table} />;
      default: return null;
    }
  };

  const skin = findSkin(look.skin);
  const toneName = skin.tones.find((t) => t.id === look.tone).name;

  return (
    <SoundProvider enabled={sound} onEnabledChange={(next) => change({ sound: next })}>
      <ThemeProvider theme={theme}>
        <div className="app">
          <header className="topbar">
            <Window className="brand">
              <h1>きせかえCSV</h1>
              <Link to="/user" className="me" title="ユーザー情報を変更">
                {character && <UserIcon src={iconSrc(character, ownIcon)} own={character === OWN_ICON} />}
                <span>{name || 'ゲスト'}</span>
              </Link>
            </Window>
            <Tabs value={pathname} onValueChange={(next) => navigate(next)}>
              <TabsList aria-label="画面">
                {Object.entries(PAGES).map(([path, label]) => <Tab key={path} value={path}>{label}</Tab>)}
              </TabsList>
            </Tabs>
            <Window className="session">
              <Button aria-haspopup="dialog" sound="modalOpen" onClick={() => setDressing(true)}>
                着せ替え<span className="now">{skin.name}・{toneName}</span>
              </Button>
              <SoundPicker value={sound ? soundSet : null} onChange={(next) => change({ soundSet: next })} />
            </Window>
          </header>

          <main>
            <Outlet context={{ prefs, save, draft, setDraft, renderPart }} />
          </main>

          <footer>CSVの中身はこのブラウザの中だけで処理します。送信も保存もしません。</footer>
        </div>

        <SideDrawer open={dressing} title="着せ替え" onClose={() => setDressing(false)}>
          <Wardrobe
            look={look}
            font={font}
            onChange={(next) => {
              playSound('cursor');
              change(next);
            }}
          />
        </SideDrawer>
        <Toaster toaster={toaster} />
        <ScrollRestoration />
      </ThemeProvider>
    </SoundProvider>
  );
}

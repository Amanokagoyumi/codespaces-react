import { useState } from 'react';
import {
  BP_LABEL, COLS, DEFAULT_LAYOUT, PART_TYPES, PRESETS, addPart, regenerateOthers, removePart, updatePart,
} from '../lib/parts';
import ConfirmDialog from './ConfirmDialog';
import PartGrid from './PartGrid';
import PropertyDrawer from './PropertyDrawer';
import Window from './Window';

/** レイアウト変更の画面。下書きを編集し、「保存」ではじめて使う画面に反映する。 */
export default function LayoutEditor({ draft, dirty, onDraft, onSave, onDiscard, renderPart }) {
  const [bp, setBp] = useState('lg');
  const [settingId, setSettingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [resetting, setResetting] = useState(false);
  const find = (id) => draft.parts.find((p) => p.id === id) ?? null;

  const add = (type) => {
    const { id, layout } = addPart(draft, type);
    onDraft(layout);
    setSettingId(id);
  };

  return (
    <div className="editor">
      <Window className="palette" aria-label="部品と画面幅">
        <div>
          <h2>部品を追加</h2>
          <p className="hint">⠿ をつかんで移動、右下の角で大きさを変更</p>
        </div>
        <ul className="palette-list">
          {Object.entries(PART_TYPES).map(([type, def]) => (
            <li key={type}>
              <button type="button" className="palette-item" onClick={() => add(type)}>
                <span className="glyph" aria-hidden="true">{def.glyph}</span>
                {def.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="palette-side">
          <div className="row">
            <span className="muted">型から選ぶ</span>
            {Object.entries(PRESETS).map(([id, p]) => (
              <button key={id} type="button" className="small" onClick={() => onDraft(p.layout)}>{p.name}</button>
            ))}
          </div>
          <div className="row">
            <span className="muted">編集中の画面幅</span>
            <strong>{BP_LABEL[bp]}・{COLS[bp]}列</strong>
            <button type="button" className="small" onClick={() => onDraft(regenerateOthers(draft, bp))}>
              ほかの画面幅をこの配置で作り直す
            </button>
          </div>
        </div>
      </Window>

      <div className="canvas">
        <PartGrid
          editable
          layout={draft}
          onLayouts={(layouts) => onDraft({ ...draft, layouts })}
          onBreakpoint={setBp}
          onSettings={setSettingId}
          onRemove={setRemovingId}
          renderPart={renderPart}
        />
        {!draft.parts.length && <p className="empty">部品がありません。上の一覧から追加してください。</p>}
      </div>

      <Window className="savebar" aria-label="保存">
        <span className={dirty ? 'dirty' : 'muted'} role="status">{dirty ? '未保存の変更があります' : '保存済み'}</span>
        <div className="row">
          <button type="button" onClick={() => setResetting(true)}>初期化</button>
          <button type="button" disabled={!dirty} onClick={onDiscard}>破棄</button>
          <button type="button" className="primary" data-sound="none" disabled={!dirty} onClick={onSave}>保存</button>
        </div>
      </Window>

      <PropertyDrawer
        part={find(settingId)}
        onClose={() => setSettingId(null)}
        onChange={(change) => onDraft(updatePart(draft, settingId, change))}
      />
      <ConfirmDialog
        open={find(removingId) !== null}
        title={`「${find(removingId)?.label ?? ''}」を削除しますか？`}
        cancel="やめる"
        confirm="削除"
        onCancel={() => setRemovingId(null)}
        onConfirm={() => {
          onDraft(removePart(draft, removingId));
          setRemovingId(null);
        }}
      >
        保存するまでは「破棄」で元に戻せます。
      </ConfirmDialog>
      <ConfirmDialog
        open={resetting}
        title="初期レイアウトに戻しますか？"
        cancel="やめる"
        confirm="初期化する"
        onCancel={() => setResetting(false)}
        onConfirm={() => {
          onDraft(DEFAULT_LAYOUT);
          setResetting(false);
        }}
      >
        下書きが最初の配置に変わります。使う画面には「保存」で反映します。
      </ConfirmDialog>
    </div>
  );
}

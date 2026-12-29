import { PANELS, PRESETS, addPanel, visiblePanels } from '../lib/panels';

export default function LayoutBar({ layouts, onChange, onDone, onCancel }) {
  const visible = visiblePanels(layouts);
  const hidden = Object.keys(PANELS).filter((id) => !visible.includes(id));
  return (
    <section className="drawer layout-bar" aria-label="配置の変更">
      <p>⠿ をつかんで移動、右下の角で大きさを変えられます。配置は画面の幅（広い・中くらい・狭い）ごとに覚えます。</p>
      <div className="row">
        <span className="bar-label">部品を足す</span>
        {hidden.map((id) => (
          <button key={id} type="button" onClick={() => onChange(addPanel(layouts, id))}>＋ {PANELS[id].name}</button>
        ))}
        {!hidden.length && <span className="muted">すべて置いてあります</span>}
      </div>
      <div className="row">
        <span className="bar-label">型から選ぶ</span>
        {Object.entries(PRESETS).map(([id, p]) => (
          <button key={id} type="button" onClick={() => onChange(p.layouts)}>{p.name}</button>
        ))}
      </div>
      <div className="row">
        <button type="button" className="primary" onClick={onDone}>この配置にする</button>
        <button type="button" onClick={onCancel}>変更をやめて戻す</button>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Responsive, useContainerWidth } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import { BREAKPOINTS, COLS, limitsOf, nudge, plainLayouts, stretch, withLimits } from '../lib/parts';
import Window from './Window';

const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const MARGIN = [14, 14];
const NO_PADDING = [0, 0];

const breakpointFor = (width) => Object.keys(BREAKPOINTS).find((bp) => width > BREAKPOINTS[bp]) ?? 'xs';

/**
 * 見る画面と、レイアウト変更の画面で共通のグリッド。
 * editable でないときは、移動も大きさの変更もできない普通の画面になる。
 */
export default function PartGrid({ layout, editable = false, onLayouts, onBreakpoint, onSettings, onRemove, renderPart }) {
  const { width, containerRef, mounted } = useContainerWidth();
  const breakpoint = breakpointFor(width);
  const { parts, layouts } = layout;
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    if (mounted) onBreakpoint?.(breakpoint);
  }, [mounted, breakpoint, onBreakpoint]);

  const commit = (items) => {
    const next = plainLayouts({ ...layouts, [breakpoint]: items });
    if (JSON.stringify(next) !== JSON.stringify(layouts)) onLayouts(next);
  };

  const onGripKey = (part) => (e) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const items = layouts[breakpoint];
    const cols = COLS[breakpoint];
    const next = e.shiftKey
      ? stretch(items, part.id, e.key, cols, limitsOf(part.type, breakpoint))
      : nudge(items, part.id, e.key, cols);
    commit(next);
    const { x, y, w, h } = next.find((item) => item.i === part.id);
    setAnnounce(`${part.label}: 左から${x + 1}列目、上から${y + 1}段目、幅${w}、高さ${h}`);
  };

  return (
    <div ref={containerRef} className={`part-grid ${editable ? 'is-editing' : ''}`}>
      {mounted && (
        <Responsive
          width={width}
          layouts={withLimits(layout)}
          breakpoint={breakpoint}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={32}
          margin={MARGIN}
          containerPadding={NO_PADDING}
          dragConfig={{ enabled: editable, handle: '.grip' }}
          resizeConfig={{ enabled: editable, handles: ['se'] }}
          onDragStop={commit}
          onResizeStop={commit}
        >
          {parts.map((part) => (
            <div key={part.id}>
              <Window className="cell" aria-labelledby={`title-${part.id}`}>
                <header className="cell-head">
                  <h2 id={`title-${part.id}`}>{part.label}</h2>
                  {editable && (
                    <div className="chrome">
                      <button type="button" onClick={() => onSettings(part.id)} aria-label={`${part.label}の設定`} title="設定">⚙</button>
                      <button type="button" onClick={() => onRemove(part.id)} aria-label={`${part.label}を削除`} title="削除">✕</button>
                      <button
                        type="button"
                        className="grip"
                        onKeyDown={onGripKey(part)}
                        aria-label={`${part.label}を動かす`}
                        title="つかんで移動。矢印キーで移動、Shift＋矢印キーで大きさ変更"
                      >
                        ⠿
                      </button>
                    </div>
                  )}
                </header>
                {/* 変更中は、中身を操作できないようにする（React 18 では inert を文字列で渡す） */}
                <div className="cell-body" inert={editable ? '' : undefined}>{renderPart(part)}</div>
              </Window>
            </div>
          ))}
        </Responsive>
      )}
      <p className="sr-only" role="status">{announce}</p>
    </div>
  );
}

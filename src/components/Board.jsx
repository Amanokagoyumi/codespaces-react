import { useState } from 'react';
import { Responsive, useContainerWidth } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import { BREAKPOINTS, COLS, PANELS, nudge, plainLayouts, removePanel, stretch, visiblePanels, withLimits } from '../lib/panels';

const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const MARGIN = [14, 14];
const NO_PADDING = [0, 0];

export default function Board({ layouts, editing, onChange, renderPanel }) {
  const { width, containerRef, mounted } = useContainerWidth();
  const [breakpoint, setBreakpoint] = useState('lg');
  const limited = withLimits(layouts);

  const commit = (next) => {
    const plain = plainLayouts(next);
    if (JSON.stringify(plain) !== JSON.stringify(layouts)) onChange(plain);
  };

  const onGripKey = (id) => (e) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const items = layouts[breakpoint];
    const limits = limited[breakpoint].find((item) => item.i === id);
    const next = e.shiftKey
      ? stretch(items, id, e.key, COLS[breakpoint], limits)
      : nudge(items, id, e.key, COLS[breakpoint]);
    commit({ ...layouts, [breakpoint]: next });
  };

  return (
    <div ref={containerRef} className={`board ${editing ? 'is-editing' : ''}`}>
      {mounted && (
        <Responsive
          width={width}
          layouts={limited}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={32}
          margin={MARGIN}
          containerPadding={NO_PADDING}
          dragConfig={{ enabled: editing, handle: '.grip' }}
          resizeConfig={{ enabled: editing, handles: ['se'] }}
          onBreakpointChange={setBreakpoint}
          onDragStop={(items) => commit({ ...layouts, [breakpoint]: items })}
          onResizeStop={(items) => commit({ ...layouts, [breakpoint]: items })}
        >
          {visiblePanels(layouts).map((id) => (
            <section key={id} className="panel" aria-labelledby={`panel-${id}`}>
              <header className="panel-head">
                {editing && (
                  <button
                    type="button"
                    className="grip"
                    onKeyDown={onGripKey(id)}
                    aria-label={`${PANELS[id].name}を動かす`}
                    title="つかんで移動。矢印キーで移動、Shift＋矢印キーで大きさ変更"
                  >
                    ⠿
                  </button>
                )}
                <h2 id={`panel-${id}`}>{PANELS[id].name}</h2>
                {editing && (
                  <button type="button" className="hide" onClick={() => onChange(removePanel(layouts, id))} aria-label={`${PANELS[id].name}を外す`} title="外す">
                    ✕
                  </button>
                )}
              </header>
              {/* 配置の変更中は、中身を操作できないようにする（React 18 では inert を文字列で渡す） */}
              <div className="panel-body" inert={editing ? '' : undefined}>{renderPanel(id)}</div>
            </section>
          ))}
        </Responsive>
      )}
    </div>
  );
}

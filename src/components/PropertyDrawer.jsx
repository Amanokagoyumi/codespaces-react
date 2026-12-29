import { useId } from 'react';
import { PART_TYPES, SIDES } from '../lib/parts';
import SideDrawer from './SideDrawer';

export default function PropertyDrawer({ part, onClose, onChange }) {
  const id = useId();
  return (
    <SideDrawer open={part !== null} title={part ? `${PART_TYPES[part.type].name}の設定` : ''} onClose={onClose}>
      {part && (
        <div className="stack">
          <p className="muted">変更は下書きにすぐ反映されます。確定は画面下の「保存」です。</p>
          <label htmlFor={`${id}-label`}>見出し</label>
          <input id={`${id}-label`} type="text" value={part.label} onChange={(e) => onChange({ label: e.target.value })} />
          {PART_TYPES[part.type].hasSide && (
            <fieldset>
              <legend>扱うファイル</legend>
              {Object.entries(SIDES).map(([side, name]) => (
                <label key={side} className="check">
                  <input type="radio" name={`${id}-side`} checked={part.side === side} onChange={() => onChange({ side })} />
                  {name}
                </label>
              ))}
            </fieldset>
          )}
        </div>
      )}
    </SideDrawer>
  );
}

import { Field, FieldLabel, Input, RadioGroup, RadioGroupItem } from '@bruceblay/materia-ui';
import { PART_TYPES, SIDES } from '../lib/parts';
import SideDrawer from './SideDrawer';

export default function PropertyDrawer({ part, onClose, onChange }) {
  return (
    <SideDrawer open={part !== null} title={part ? `${PART_TYPES[part.type].name}の設定` : ''} onClose={onClose}>
      {part && (
        <div className="stack">
          <p className="muted">変更は下書きにすぐ反映されます。確定は画面下の「保存」です。</p>
          <Field>
            <FieldLabel htmlFor="part-label">見出し</FieldLabel>
            <Input id="part-label" value={part.label} onChange={(e) => onChange({ label: e.target.value })} />
          </Field>
          {PART_TYPES[part.type].hasSide && (
            <fieldset>
              <legend>扱うファイル</legend>
              <RadioGroup aria-label="扱うファイル" value={part.side} onValueChange={(side) => onChange({ side })}>
                {Object.entries(SIDES).map(([side, name]) => <RadioGroupItem key={side} value={side}>{name}</RadioGroupItem>)}
              </RadioGroup>
            </fieldset>
          )}
        </div>
      )}
    </SideDrawer>
  );
}

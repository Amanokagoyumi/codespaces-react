import { RadioGroup, RadioGroupItem } from '@bruceblay/materia-ui';
import { AUTO_FONT, FONTS } from '../lib/fonts';
import { SKINS } from '../lib/skins';

const FONT_CHOICES = [{ id: AUTO_FONT, name: '見た目に合わせる' }, ...FONTS];

/** 着せ替えの一覧。見本は実際の data-skin / data-tone で描くので、本体と必ず同じ見た目になる。 */
export default function Wardrobe({ look, font, onChange }) {
  return (
    <div className="stack">
      {SKINS.map((skin) => (
        <fieldset key={skin.id}>
          <legend>{skin.name}</legend>
          <div className="looks">
            {skin.tones.map((tone) => (
              <label key={tone.id} className="look">
                <input
                  type="radio"
                  name="look"
                  checked={look.skin === skin.id && look.tone === tone.id}
                  onChange={() => onChange({ look: { skin: skin.id, tone: tone.id } })}
                />
                <span className="mini" data-skin={skin.id} data-tone={tone.id} aria-hidden="true">
                  <span className="mini-panel">
                    <i className="mini-title" />
                    <i className="mini-line" />
                    <i className="mini-line st-added" />
                    <i className="mini-line st-changed" />
                  </span>
                </span>
                <span>{tone.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset>
        <legend>書体</legend>
        <RadioGroup aria-label="書体" value={font} onValueChange={(next) => onChange({ font: next })}>
          {FONT_CHOICES.map((f) => <RadioGroupItem key={f.id} value={f.id}>{f.name}</RadioGroupItem>)}
        </RadioGroup>
      </fieldset>
    </div>
  );
}

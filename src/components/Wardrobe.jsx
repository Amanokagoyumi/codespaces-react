import { Avatar, AvatarImage, RadioGroup, RadioGroupItem } from '@bruceblay/materia-ui';
import { CHARACTERS } from '../assets/characters';
import { AUTO_FONT, FONTS } from '../lib/fonts';
import { SKINS } from '../lib/skins';
import { SOUND_SETS, selectSounds } from '../lib/sounds';

const FONT_CHOICES = [{ id: AUTO_FONT, name: '見た目に合わせる' }, ...FONTS];
const CHARACTER_CHOICES = [{ id: null }, ...CHARACTERS];

/** 着せ替えの一覧。見本は実際の data-skin / data-tone で描くので、本体と必ず同じ見た目になる。 */
export default function Wardrobe({ look, font, character, soundSet, onChange }) {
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
      <fieldset>
        <legend>ドット絵</legend>
        <div className="faces">
          {CHARACTER_CHOICES.map(({ id, image }, n) => (
            <label key={id} className="face">
              <input
                type="radio"
                name="character"
                aria-label={image ? `ドット絵 ${n}` : 'ドット絵なし'}
                checked={character === id}
                onChange={() => onChange({ character: id })}
              />
              {image ? <Avatar size="sm"><AvatarImage src={image} alt="" /></Avatar> : 'なし'}
            </label>
          ))}
        </div>
      </fieldset>
      {SOUND_SETS.length > 1 && (
        <fieldset>
          <legend>効果音の種類</legend>
          <RadioGroup aria-label="効果音の種類" value={soundSet} onValueChange={(next) => onChange({ soundSet: next })}>
            {SOUND_SETS.map((s) => (
              // 部品は onValueChange より先に音を鳴らすので、押した時点で切り替えて、選んだほうの音を聞かせる
              <div key={s.id} onClickCapture={() => selectSounds(s.id)}>
                <RadioGroupItem value={s.id}>{s.name}</RadioGroupItem>
              </div>
            ))}
          </RadioGroup>
          <p className="muted">画面の上の「効果音」が「入」のときに鳴ります。</p>
        </fieldset>
      )}
    </div>
  );
}
